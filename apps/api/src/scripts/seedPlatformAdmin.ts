/**
 * Step 2 — Seed the first Platform Super Admin
 *
 * Safe to re-run: upserts by email (does not touch tenants/users).
 *
 * Required env (apps/api/.env):
 *   SUPER_ADMIN_EMAIL
 *   SUPER_ADMIN_PASSWORD
 *   SUPER_ADMIN_NAME (optional, default "Super Admin")
 *
 * Usage:
 *   npm run seed:admin --workspace=@invoiceflow/api
 */
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

dotenv.config()

const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.SUPER_ADMIN_PASSWORD
const name = process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin'

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required')
  }

  if (!email || !password) {
    throw new Error(
      'Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in apps/api/.env before seeding',
    )
  }

  if (password.length < 8) {
    throw new Error('SUPER_ADMIN_PASSWORD must be at least 8 characters')
  }

  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  })
  const prisma = new PrismaClient({ adapter })

  try {
    const hashedPassword = await bcrypt.hash(password, 10)

    const admin = await prisma.platformAdmin.upsert({
      where: { email },
      update: {
        name,
        password: hashedPassword,
      },
      create: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    })

    console.log('✅ Platform Super Admin ready:')
    console.log(`   id:    ${admin.id}`)
    console.log(`   name:  ${admin.name}`)
    console.log(`   email: ${admin.email}`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error('❌ Seed failed:', error.message ?? error)
  process.exit(1)
})
