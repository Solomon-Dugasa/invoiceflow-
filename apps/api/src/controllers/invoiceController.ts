import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { sendInvoiceEmail } from '../services/emailService'
import { generateInvoicePdf } from '../services/invoicePdfService'
import dotenv from 'dotenv'
dotenv.config()

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})
const prisma = new PrismaClient({ adapter })

// ─────────────────────────────────────────────────────
// HELPER — Generate Invoice Number
//
// Finds the last invoice number and increments it
// Example: INV-0001, INV-0002, INV-0003...
// ─────────────────────────────────────────────────────
const generateInvoiceNumber = async (tenantId: string): Promise<string> => {
  const invoices = await prisma.invoice.findMany({
    where: { tenantId },
    select: { invoiceNumber: true },
  })

  let maxNumber = 0

  for (const invoice of invoices) {
    const match = invoice.invoiceNumber.match(/INV-(\d+)/i)
    if (match) {
      maxNumber = Math.max(maxNumber, parseInt(match[1], 10))
    }
  }

  return `INV-${String(maxNumber + 1).padStart(4, '0')}`
}


//CREATE INVOICE

export const createInvoice = async (req: any, res: any) => {
  try {
    const { tenantId, userId } = req.user
    const {
      clientId,
      dueDate,
      taxRate,
      notes,
      items   // array of line items
    } = req.body

    // ── Validate required fields ──────────────────────
    if (!clientId || !dueDate || !items || items.length === 0) {
      return res.status(400).json({
        error: 'Client, due date and at least one item are required'
      })
    }

    // ── Verify client belongs to this tenant ──────────
    const client = await prisma.client.findFirst({
      where: { id: clientId, tenantId }
    })

    if (!client) {
      return res.status(404).json({ error: 'Client not found' })
    }

    // ── Calculate totals ──────────────────────────────
    // subtotal = sum of all line items
    const subtotal = items.reduce((sum: number, item: any) => {
      return sum + (item.quantity * item.unitPrice)
    }, 0)

    // tax = subtotal × taxRate (default 0 if not provided)
    const taxAmount = subtotal * ((taxRate || 0) / 100)

    // total = subtotal + tax
    const total = subtotal + taxAmount

    // ── Generate invoice number ───────────────────────
    let invoiceNumber = await generateInvoiceNumber(tenantId)

    // ── Create invoice + items in one transaction ─────
    // Retry once if two requests race for the same number
    let invoice
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        invoice = await prisma.$transaction(async (tx) => {
          const invoice = await tx.invoice.create({
            data: {
              invoiceNumber,
              status: 'DRAFT',
              dueDate: new Date(dueDate),
              subtotal,
              tax: taxAmount,
              total,
              notes: notes || null,
              clientId,
              tenantId,
              createdById: userId,
              items: {
                create: items.map((item: any) => ({
                  description: item.description,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  amount: item.quantity * item.unitPrice
                }))
              }
            },
            include: {
              items: true,
              client: true
            }
          })

          return invoice
        })
        break
      } catch (error: any) {
        const isDuplicateNumber =
          error?.code === 'P2002' &&
          error?.meta?.target?.includes('invoiceNumber')

        if (!isDuplicateNumber || attempt === 1) {
          throw error
        }

        invoiceNumber = await generateInvoiceNumber(tenantId)
      }
    }

    if (!invoice) {
      return res.status(500).json({ error: 'Internal server error' })
    }

    return res.status(201).json({
      message: 'Invoice created successfully',
      invoice
    })

  } catch (error) {
    console.error('Create invoice error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//GET ALL INVOICES FOR A TENANT
// ─────────────────────────────────────────────────────
// GET ALL INVOICES
// GET /api/invoices
//
// What it does:
// Returns all invoices for this tenant
// Supports filtering by status
// Example: GET /api/invoices?status=SENT
// ─────────────────────────────────────────────────────
export const getInvoices = async (req: any, res: any) => {
  try {
    const { tenantId } = req.user
    const { status } = req.query   // optional filter

    const invoices = await prisma.invoice.findMany({
      where: {
        tenantId,
        // Only filter by status if provided
        ...(status && { status: status as any })
      },
      orderBy: { createdAt: 'desc' },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: true,
        payment: true
      }
    })

    return res.status(200).json({ invoices })

  } catch (error) {
    console.error('Get invoices error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// GET ONE INVOICE
export const getInvoice = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user

    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId },
      include: {
        client: true,
        items: true,
        payment: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    return res.status(200).json({ invoice })

  } catch (error) {
    console.error('Get invoice error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// DOWNLOAD INVOICE PDF
// GET /api/invoices/:id/pdf
export const downloadInvoicePdf = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user

    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId },
      include: {
        client: true,
        items: true,
        tenant: {
          select: { name: true },
        },
      },
    })

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    const pdfBuffer = await generateInvoicePdf({
      invoiceNumber: invoice.invoiceNumber,
      status: invoice.status,
      dueDate: invoice.dueDate,
      createdAt: invoice.createdAt,
      subtotal: invoice.subtotal,
      tax: invoice.tax,
      total: invoice.total,
      notes: invoice.notes,
      companyName: invoice.tenant.name,
      client: {
        name: invoice.client.name,
        email: invoice.client.email,
        phone: invoice.client.phone,
        address: invoice.client.address,
        currency: invoice.client.currency,
      },
      items: invoice.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: item.amount,
      })),
    })

    const filename = `${invoice.invoiceNumber}.pdf`

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    return res.send(pdfBuffer)
  } catch (error) {
    console.error('Download invoice PDF error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//UPDATE INVOICE 
export const updateInvoice = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user
    const { dueDate, taxRate, notes, items } = req.body

    // ── Find the invoice ──────────────────────────────
    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, tenantId }
    })

    if (!existingInvoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    // ── Only DRAFT invoices can be edited ─────────────
    if (existingInvoice.status !== 'DRAFT') {
      return res.status(400).json({
        error: `Cannot edit a ${existingInvoice.status} invoice. Only DRAFT invoices can be edited.`
      })
    }

    // ── Recalculate totals if items provided ──────────
    let subtotal = existingInvoice.subtotal
    let taxAmount = existingInvoice.tax
    let total = existingInvoice.total

    if (items && items.length > 0) {
      subtotal = items.reduce((sum: number, item: any) => {
        return sum + (item.quantity * item.unitPrice)
      }, 0)
      taxAmount = subtotal * ((taxRate || 0) / 100)
      total = subtotal + taxAmount
    }

    // ── Update invoice in transaction ─────────────────
    const invoice = await prisma.$transaction(async (tx) => {
      // If new items provided, delete old ones and recreate
      if (items && items.length > 0) {
        await tx.invoiceItem.deleteMany({
          where: { invoiceId: id }
        })
      }

      const invoice = await tx.invoice.update({
        where: { id },
        data: {
          dueDate: dueDate ? new Date(dueDate) : existingInvoice.dueDate,
          subtotal,
          tax: taxAmount,
          total,
          notes: notes || existingInvoice.notes,
          ...(items && items.length > 0 && {
            items: {
              create: items.map((item: any) => ({
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                amount: item.quantity * item.unitPrice
              }))
            }
          })
        },
        include: {
          items: true,
          client: true
        }
      })

      return invoice
    })

    return res.status(200).json({
      message: 'Invoice updated successfully',
      invoice
    })

  } catch (error) {
    console.error('Update invoice error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}


//DELETE INVOICE
export const deleteInvoice = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, tenantId }
    })

    if (!existingInvoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    // ── Only DRAFT invoices can be deleted ────────────
    if (existingInvoice.status !== 'DRAFT') {
      return res.status(400).json({
        error: `Cannot delete a ${existingInvoice.status} invoice`
      })
    }

    await prisma.invoice.delete({ where: { id } })

    return res.status(200).json({
      message: 'Invoice deleted successfully'
    })

  } catch (error) {
    console.error('Delete invoice error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//SEND INVOICE
// ─────────────────────────────────────────────────────
// SEND INVOICE
// PATCH /api/invoices/:id/send
// ─────────────────────────────────────────────────────
export const sendInvoice = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, tenantId },
      include: {
        client: true,
        tenant: true,
        items: true
      }
    })

    if (!existingInvoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    // ── Only DRAFT invoices can be sent ───────────────
    if (existingInvoice.status !== 'DRAFT') {
      return res.status(400).json({
        error: `Invoice is already ${existingInvoice.status}`
      })
    }

    // ── Update status to SENT ─────────────────────────
    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status: 'SENT' },
      include: {
        client: true,
        items: true
      }
    })

    // ── Send email to client ──────────────────────────
    await sendInvoiceEmail({
      to: existingInvoice.client.email,
      clientName: existingInvoice.client.name,
      companyName: existingInvoice.tenant.name,
      invoiceNumber: existingInvoice.invoiceNumber,
      total: existingInvoice.total,
      dueDate: existingInvoice.dueDate.toDateString(),
      invoiceId: existingInvoice.id
    })

    return res.status(200).json({
      message: `Invoice sent to ${existingInvoice.client.email} successfully`,
      invoice
    })

  } catch (error) {
    console.error('Send invoice error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//UPDATE INVOICE STATUS
export const updateInvoiceStatus = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user
    const { status } = req.body

    const validStatuses = ['DRAFT', 'SENT', 'PAID', 'OVERDUE']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status. Must be DRAFT, SENT, PAID or OVERDUE'
      })
    }

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, tenantId }
    })

    if (!existingInvoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status: status as any }
    })

    return res.status(200).json({
      message: 'Invoice status updated',
      invoice
    })

  } catch (error) {
    console.error('Update status error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}