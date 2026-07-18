import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import dotenv from 'dotenv'
dotenv.config()

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})
const prisma = new PrismaClient({ adapter })

//CREATE CLIENT
export const createClient = async (req: any, res: any) => {
  try {
    const { name, email, phone, address, currency } = req.body
    const tenantId = req.user.tenantId   // from JWT token

    // ── Validate required fields ──────────────────────
    if (!name || !email) {
      return res.status(400).json({
        error: 'Name and email are required'
      })
    }

    // ── Create the client ─────────────────────────────
    const client = await prisma.client.create({
      data: {
        name,
        email,
        phone: phone || null,
        address: address || null,
        currency: currency || 'USD',
        tenantId
      }
    })

    return res.status(201).json({
      message: 'Client created successfully',
      client
    })

  } catch (error) {
    console.error('Create client error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//GET CLIENTS
// ─────────────────────────────────────────────────────
export const getClients = async (req: any, res: any) => {
  try {
    const tenantId = req.user.tenantId

    const clients = await prisma.client.findMany({
      where: { tenantId },         // only this tenant's clients
      orderBy: { createdAt: 'desc' }, // newest first
      include: {
        _count: {
          select: { invoices: true } // include invoice count per client
        }
      }
    })

    return res.status(200).json({ clients })

  } catch (error) {
    console.error('Get clients error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// GET ONE CLIENT
// GET /api/clients/:id
//
// What it does:
// Returns a single client with their invoice history
// ─────────────────────────────────────────────────────
export const getClient = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const tenantId = req.user.tenantId

    const client = await prisma.client.findFirst({
      where: {
        id,
        tenantId    // security check — must belong to this tenant
      },
      include: {
        invoices: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            invoiceNumber: true,
            status: true,
            total: true,
            dueDate: true,
            createdAt: true
          }
        }
      }
    })

    if (!client) {
      return res.status(404).json({ error: 'Client not found' })
    }

    return res.status(200).json({ client })

  } catch (error) {
    console.error('Get client error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// UPDATE CLIENT
// Updates a client's details

export const updateClient = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const tenantId = req.user.tenantId
    const { name, email, phone, address, currency } = req.body

    // ── Check client exists and belongs to this tenant ─
    const existingClient = await prisma.client.findFirst({
      where: { id, tenantId }
    })

    if (!existingClient) {
      return res.status(404).json({ error: 'Client not found' })
    }

    // ── Update the client ─────────────────────────────
    const client = await prisma.client.update({
      where: { id },
      data: {
        name: name || existingClient.name,
        email: email || existingClient.email,
        phone: phone || existingClient.phone,
        address: address || existingClient.address,
        currency: currency || existingClient.currency
      }
    })

    return res.status(200).json({
      message: 'Client updated successfully',
      client
    })

  } catch (error) {
    console.error('Update client error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// DELETE CLIENT
// Only OWNER and ACCOUNTANT can delete

export const deleteClient = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const tenantId = req.user.tenantId

    // ── Check client exists and belongs to this tenant ─
    const existingClient = await prisma.client.findFirst({
      where: { id, tenantId }
    })

    if (!existingClient) {
      return res.status(404).json({ error: 'Client not found' })
    }

    // ── Delete the client ─────────────────────────────
    await prisma.client.delete({
      where: { id }
    })

    return res.status(200).json({
      message: 'Client deleted successfully'
    })

  } catch (error) {
    console.error('Delete client error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}