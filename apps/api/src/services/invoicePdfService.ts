import PDFDocument from 'pdfkit'

const BRAND_COLOR = '#2D75BD'
const INK_COLOR = '#0F172A'
const MUTED_COLOR = '#64748B'

type InvoicePdfItem = {
  description: string
  quantity: number
  unitPrice: number
  amount: number
}

type InvoicePdfClient = {
  name: string
  email: string
  phone: string | null
  address: string | null
  currency: string
}

export type InvoicePdfData = {
  invoiceNumber: string
  status: string
  dueDate: Date
  createdAt: Date
  subtotal: number
  tax: number
  total: number
  notes: string | null
  companyName: string
  client: InvoicePdfClient
  items: InvoicePdfItem[]
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(value)
}

function formatStatus(status: string) {
  return status.charAt(0) + status.slice(1).toLowerCase()
}

export function generateInvoicePdf(data: InvoicePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    const chunks: Buffer[] = []

    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    const currency = data.client.currency || 'USD'
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right
    const left = doc.page.margins.left

    // Header
    doc
      .fillColor(BRAND_COLOR)
      .fontSize(24)
      .font('Helvetica-Bold')
      .text('InvoiceFlow', left, 50)

    doc
      .fillColor(MUTED_COLOR)
      .fontSize(10)
      .font('Helvetica')
      .text('Professional invoice management', left, 78)

    doc
      .fillColor(INK_COLOR)
      .fontSize(28)
      .font('Helvetica-Bold')
      .text('INVOICE', left, 110, { align: 'right', width: pageWidth })

    doc
      .fillColor(MUTED_COLOR)
      .fontSize(11)
      .font('Helvetica')
      .text(data.invoiceNumber, left, 142, { align: 'right', width: pageWidth })

    // Meta block
    const metaTop = 175
    doc
      .fillColor(MUTED_COLOR)
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('STATUS', left, metaTop)
    doc
      .fillColor(INK_COLOR)
      .font('Helvetica')
      .text(formatStatus(data.status), left, metaTop + 14)

    doc
      .fillColor(MUTED_COLOR)
      .font('Helvetica-Bold')
      .text('ISSUED', left + 130, metaTop)
    doc
      .fillColor(INK_COLOR)
      .font('Helvetica')
      .text(formatDate(data.createdAt), left + 130, metaTop + 14)

    doc
      .fillColor(MUTED_COLOR)
      .font('Helvetica-Bold')
      .text('DUE DATE', left + 280, metaTop)
    doc
      .fillColor(INK_COLOR)
      .font('Helvetica')
      .text(formatDate(data.dueDate), left + 280, metaTop + 14)

    // Bill from / Bill to
    const partiesTop = 235
    doc
      .fillColor(BRAND_COLOR)
      .fontSize(11)
      .font('Helvetica-Bold')
      .text('From', left, partiesTop)

    doc
      .fillColor(INK_COLOR)
      .fontSize(12)
      .font('Helvetica-Bold')
      .text(data.companyName, left, partiesTop + 18)

    doc
      .fillColor(BRAND_COLOR)
      .fontSize(11)
      .font('Helvetica-Bold')
      .text('Bill to', left + pageWidth / 2, partiesTop)

    doc
      .fillColor(INK_COLOR)
      .fontSize(12)
      .font('Helvetica-Bold')
      .text(data.client.name, left + pageWidth / 2, partiesTop + 18)

    doc
      .fillColor(MUTED_COLOR)
      .fontSize(10)
      .font('Helvetica')
      .text(data.client.email, left + pageWidth / 2, partiesTop + 36)

    let clientDetailY = partiesTop + 52
    if (data.client.phone) {
      doc.text(data.client.phone, left + pageWidth / 2, clientDetailY)
      clientDetailY += 14
    }
    if (data.client.address) {
      doc.text(data.client.address, left + pageWidth / 2, clientDetailY, {
        width: pageWidth / 2 - 10,
      })
    }

    // Line items table
    const tableTop = 330
    const colDescription = left
    const colQty = left + pageWidth * 0.55
    const colPrice = left + pageWidth * 0.68
    const colAmount = left + pageWidth * 0.82
    const rowHeight = 28

    doc
      .rect(left, tableTop, pageWidth, rowHeight)
      .fill('#F3F5F7')

    doc
      .fillColor(MUTED_COLOR)
      .fontSize(9)
      .font('Helvetica-Bold')
      .text('DESCRIPTION', colDescription + 12, tableTop + 9)
      .text('QTY', colQty, tableTop + 9)
      .text('UNIT PRICE', colPrice, tableTop + 9)
      .text('AMOUNT', colAmount, tableTop + 9)

    let currentY = tableTop + rowHeight

    for (const item of data.items) {
      if (currentY > doc.page.height - 180) {
        doc.addPage()
        currentY = doc.page.margins.top
      }

      doc
        .strokeColor('#E2E8F0')
        .moveTo(left, currentY + rowHeight)
        .lineTo(left + pageWidth, currentY + rowHeight)
        .stroke()

      doc
        .fillColor(INK_COLOR)
        .fontSize(10)
        .font('Helvetica')
        .text(item.description, colDescription + 12, currentY + 8, {
          width: pageWidth * 0.5,
        })
        .text(String(item.quantity), colQty, currentY + 8)
        .text(formatMoney(item.unitPrice, currency), colPrice, currentY + 8)
        .text(formatMoney(item.amount, currency), colAmount, currentY + 8)

      currentY += rowHeight
    }

    // Totals
    const totalsTop = Math.max(currentY + 24, 520)
    const totalsLabelX = left + pageWidth * 0.62
    const totalsValueX = left + pageWidth * 0.82

    doc
      .fillColor(MUTED_COLOR)
      .fontSize(10)
      .font('Helvetica')
      .text('Subtotal', totalsLabelX, totalsTop)
      .text(formatMoney(data.subtotal, currency), totalsValueX, totalsTop)

    doc
      .text('Tax', totalsLabelX, totalsTop + 18)
      .text(formatMoney(data.tax, currency), totalsValueX, totalsTop + 18)

    doc
      .strokeColor('#E2E8F0')
      .moveTo(totalsLabelX, totalsTop + 38)
      .lineTo(left + pageWidth, totalsTop + 38)
      .stroke()

    doc
      .fillColor(INK_COLOR)
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Total due', totalsLabelX, totalsTop + 48)
      .text(formatMoney(data.total, currency), totalsValueX, totalsTop + 48)

    // Notes
    if (data.notes) {
      const notesTop = totalsTop + 90
      doc
        .fillColor(BRAND_COLOR)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Notes', left, notesTop)

      doc
        .fillColor(MUTED_COLOR)
        .fontSize(10)
        .font('Helvetica')
        .text(data.notes, left, notesTop + 16, { width: pageWidth })
    }

    // Footer
    doc
      .fillColor(MUTED_COLOR)
      .fontSize(9)
      .font('Helvetica')
      .text(
        'Thank you for your business.',
        left,
        doc.page.height - 60,
        { align: 'center', width: pageWidth },
      )

    doc.end()
  })
}
