import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import dotenv from 'dotenv'

dotenv.config()

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})
const prisma = new PrismaClient({ adapter })

/**
 * POST /api/admin/auth/login
 * Platform Super Admin login — separate from tenant /api/auth/login
 */
export const platformLogin = async (req: any, res: any) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
      })
    }

    const admin = await prisma.platformAdmin.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    })

    if (!admin) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password)

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      {
        type: 'platform',
        adminId: admin.id,
        email: admin.email,
        role: 'SUPER_ADMIN',
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' },
    )

    return res.status(200).json({
      message: 'Logged in successfully',
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'SUPER_ADMIN',
      },
    })
  } catch (error) {
    console.error('Platform login error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

/**
 * GET /api/admin/auth/me
 * Returns the current Platform Super Admin from the JWT
 */
export const platformGetMe = async (req: any, res: any) => {
  try {
    const { adminId } = req.platformAdmin

    const admin = await prisma.platformAdmin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    })

    if (!admin) {
      return res.status(404).json({
        error: 'Platform admin not found',
      })
    }

    return res.status(200).json({
      admin: {
        ...admin,
        role: 'SUPER_ADMIN',
      },
    })
  } catch (error) {
    console.error('Platform getMe error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
