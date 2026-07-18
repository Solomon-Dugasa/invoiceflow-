import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import dotenv from 'dotenv'
dotenv.config()

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})
const prisma = new PrismaClient({ adapter })

// ─────────────────────────────────────────────────────
// GET DASHBOARD STATS
// GET /api/dashboard
//
// Returns everything the dashboard needs in one call:
// - Revenue stats
// - Invoice counts by status
// - Recent invoices
// - Monthly revenue for chart
// ─────────────────────────────────────────────────────
export const getDashboardStats = async (req: any, res: any) => {
  try {
    const { tenantId } = req.user

    // ── Get current month start and end dates ─────────
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    // ── Run all queries at the same time ──────────────
    // Promise.all runs them in parallel = faster
    const [
      totalRevenue,
      monthRevenue,
      overdueInvoices,
      paidThisMonth,
      totalClients,
      invoicesByStatus,
      recentInvoices,
      monthlyRevenue
    ] = await Promise.all([

      // 1. Total revenue ever (all paid invoices)
      prisma.invoice.aggregate({
        where: { tenantId, status: 'PAID' },
        _sum: { total: true }
      }),

      // 2. Revenue this month (paid invoices this month)
      prisma.invoice.aggregate({
        where: {
          tenantId,
          status: 'PAID',
          createdAt: { gte: monthStart, lte: monthEnd }
        },
        _sum: { total: true }
      }),

      // 3. Overdue invoices — count and total amount
      prisma.invoice.aggregate({
        where: { tenantId, status: 'OVERDUE' },
        _count: { id: true },
        _sum: { total: true }
      }),

      // 4. Paid invoices this month — count
      prisma.invoice.count({
        where: {
          tenantId,
          status: 'PAID',
          createdAt: { gte: monthStart, lte: monthEnd }
        }
      }),

      // 5. Total clients
      prisma.client.count({
        where: { tenantId }
      }),

      // 6. Invoice counts grouped by status
      prisma.invoice.groupBy({
        by: ['status'],
        where: { tenantId },
        _count: { id: true }
      }),

      // 7. Recent 5 invoices
      prisma.invoice.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          client: {
            select: { name: true, email: true }
          }
        }
      }),

      // 8. Monthly revenue for the last 6 months (for chart)
      prisma.invoice.groupBy({
        by: ['createdAt'],
        where: {
          tenantId,
          status: 'PAID',
          createdAt: {
            gte: new Date(now.getFullYear(), now.getMonth() - 5, 1)
          }
        },
        _sum: { total: true }
      })
    ])

    // ── Format invoice counts by status ───────────────
    // Convert array to object for easier use in frontend
    // [{ status: 'PAID', _count: { id: 3 } }]
    // → { PAID: 3, SENT: 2, DRAFT: 1, OVERDUE: 0 }
    const statusCounts = {
      DRAFT: 0,
      SENT: 0,
      PAID: 0,
      OVERDUE: 0
    }
    invoicesByStatus.forEach((item: any) => {
      statusCounts[item.status as keyof typeof statusCounts] = item._count.id
    })

    // ── Format monthly revenue for chart ──────────────
    // Group by month name and sum revenue
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    const monthlyData: Record<string, number> = {}

    // Initialize last 6 months with 0
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = monthNames[date.getMonth()]
      monthlyData[key] = 0
    }

    // Fill in actual revenue data
    monthlyRevenue.forEach((item: any) => {
      const month = monthNames[new Date(item.createdAt).getMonth()]
      if (monthlyData[month] !== undefined) {
        monthlyData[month] += item._sum.total || 0
      }
    })

    // Convert to array for chart
    const revenueChart = Object.entries(monthlyData).map(([month, revenue]) => ({
      month,
      revenue
    }))

    // ── Send response ─────────────────────────────────
    return res.status(200).json({
      stats: {
        totalRevenue: totalRevenue._sum.total || 0,
        monthRevenue: monthRevenue._sum.total || 0,
        overdueCount: overdueInvoices._count.id || 0,
        overdueAmount: overdueInvoices._sum.total || 0,
        paidThisMonth,
        totalClients,
        invoicesByStatus: statusCounts
      },
      recentInvoices,
      revenueChart
    })

  } catch (error) {
    console.error('Dashboard error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}