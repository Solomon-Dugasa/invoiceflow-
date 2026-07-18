import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import dotenv from 'dotenv'
dotenv.config()

// We create a Prisma client here to talk to the database
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})
const prisma = new PrismaClient({ adapter })

//SIGNUP
export const signup = async (req, res) => {
    try {
        const { name, email, password, companyName} = req.body

        // ── Validate input ────────────────────────────────
    if (!name || !email || !password || !companyName) {
      return res.status(400).json({
        error: 'All fields are required'
      })
    }

    // ── Check if email already exists ─────────────────
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return res.status(400).json({
        error: 'Email already in use'
      })
    }

    // ── Hash the password ─────────────────────────────
    const hashedPassword = await bcrypt.hash(password, 10)

    const slug = companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

       // ── Check if slug already exists ──────────────────
    const existingTenant = await prisma.tenant.findUnique({
      where: { slug }
    })
     // If slug exists, add a random number to make it unique
    const finalSlug = existingTenant
      ? `${slug}-${Math.floor(Math.random() * 1000)}`
      : slug

     const { tenant, user } = await prisma.$transaction(async (tx) => {
      // Create the company (tenant) first
      const tenant = await tx.tenant.create({
        data: {
          name: companyName,
          slug: finalSlug,
          plan: 'FREE'
        }
      })

      // Then create the user linked to that company
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: 'OWNER',        // First user is always the owner
          tenantId: tenant.id   // Link user to the tenant
        }
      })

      return { tenant, user }
    })

    // ── Generate JWT token ─────────────────────────────
      const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: tenant.id
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }   // Token expires in 7 days
    )

    // ── Send response ────────────────────────────────
    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        plan: tenant.plan
      }
    })


 } catch (error) {
    console.error('Signup error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // ── Validate input ────────────────────────────────
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required'
      })
    }

    // ── Find user with their tenant info ──────────────
    // We use "include" to also fetch the tenant data

    const user = await prisma.user.findUnique({
      where: { email },
      include: { tenant: true } // Include tenant info for the user
    })

    // ── User not found ────────────────────────────────
    
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials'
      })
    }

    // ── Compare password ──────────────────────────────
    // bcrypt compares the plain password with the stored hash
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid credentials'
      })
    }

    // ── Generate JWT token ────────────────────────────
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    // ── Send response ─────────────────────────────────
    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      tenant: {
        id: user.tenant.id,
        name: user.tenant.name,
        slug: user.tenant.slug,
        plan: user.tenant.plan
      }
    })

  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

//GET CURRENT USER
export const getMe = async (req, res) => {
  try {
    // req.user is set by the auth middleware
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { tenant: true }
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      tenant: {
        id: user.tenant.id,
        name: user.tenant.name,
        slug: user.tenant.slug,
        plan: user.tenant.plan
      }
    })

  } catch (error) {
    console.error('Get me error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}