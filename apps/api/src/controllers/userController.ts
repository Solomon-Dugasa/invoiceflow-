import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import dotenv from 'dotenv'
import { sendInviteEmail } from '../services/emailService'
dotenv.config()

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})
const prisma = new PrismaClient({ adapter })

// ─────────────────────────────────────────────────────
// GET ALL MEMBERS
// GET /api/users
// ─────────────────────────────────────────────────────
export const getMembers = async (req: any, res: any) => {
  try {
    const { tenantId } = req.user

    const members = await prisma.user.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    })

    return res.status(200).json({ members })

  } catch (error) {
    console.error('Get members error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// INVITE MEMBER
// POST /api/users/invite
//
// 1. Validates email + role
// 2. Generates unique token
// 3. Saves invite to DB with 24hr expiry
// 4. Sends invite email via Mailhog
// ─────────────────────────────────────────────────────
export const inviteMember = async (req: any, res: any) => {
  try {
    const { tenantId, userId } = req.user
    const { email, role } = req.body

    // ── Validate input ────────────────────────────────
    if (!email || !role) {
      return res.status(400).json({
        error: 'Email and role are required'
      })
    }

    // ── Validate role ─────────────────────────────────
    const validRoles = ['ACCOUNTANT', 'VIEWER']
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        error: 'Role must be ACCOUNTANT or VIEWER'
      })
    }

    // ── Check if user already exists ──────────────────
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return res.status(400).json({
        error: 'A user with this email already exists'
      })
    }

    // ── Check if active invite already sent ───────────
    const existingInvite = await prisma.invite.findFirst({
      where: {
        email,
        tenantId,
        accepted: false,
        expiresAt: { gt: new Date() }
      }
    })

    if (existingInvite) {
      return res.status(400).json({
        error: 'An active invite has already been sent to this email'
      })
    }

    // ── Generate unique secure token ──────────────────
    const token = crypto.randomBytes(32).toString('hex')

    // ── Set expiry to 24 hours from now ───────────────
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + 24)

    // ── Get inviter and tenant details for email ──────
    const inviter = await prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: true }
    })

    // ── Save invite to database ───────────────────────
    await prisma.invite.create({
      data: {
        email,
        role: role as any,
        token,
        expiresAt,
        tenantId,
        invitedById: userId
      }
    })

    // ── Send invite email ─────────────────────────────
    await sendInviteEmail({
      to: email,
      inviterName: inviter!.name,
      companyName: inviter!.tenant.name,
      role,
      inviteToken: token
    })

    return res.status(201).json({
      message: `Invite sent to ${email} successfully`
    })

  } catch (error) {
    console.error('Invite member error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// GET INVITE PREVIEW (public)
// GET /api/users/invite/:token
// ─────────────────────────────────────────────────────
export const getInvitePreview = async (req: any, res: any) => {
  try {
    const { token } = req.params

    const invite = await prisma.invite.findUnique({
      where: { token },
      include: {
        tenant: { select: { name: true } },
        invitedBy: { select: { name: true } },
      },
    })

    if (!invite) {
      return res.status(404).json({ error: 'Invalid invite link' })
    }

    if (invite.accepted) {
      return res.status(400).json({
        error: 'This invite has already been used',
      })
    }

    if (new Date() > invite.expiresAt) {
      return res.status(400).json({
        error: 'This invite has expired. Please ask for a new one.',
      })
    }

    return res.status(200).json({
      invite: {
        email: invite.email,
        role: invite.role,
        companyName: invite.tenant.name,
        inviterName: invite.invitedBy.name,
        expiresAt: invite.expiresAt,
      },
    })
  } catch (error) {
    console.error('Get invite preview error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// REVOKE PENDING INVITE
// DELETE /api/users/invites/:id
// ─────────────────────────────────────────────────────
export const revokeInvite = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId } = req.user

    const invite = await prisma.invite.findFirst({
      where: {
        id,
        tenantId,
        accepted: false,
      },
    })

    if (!invite) {
      return res.status(404).json({ error: 'Invite not found' })
    }

    await prisma.invite.delete({ where: { id } })

    return res.status(200).json({
      message: `Invite to ${invite.email} has been revoked`,
    })
  } catch (error) {
    console.error('Revoke invite error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// ACCEPT INVITE
// POST /api/users/accept-invite
//
// Sara clicks the link in her email
// She enters her name + password
// App verifies token → creates her account
// ─────────────────────────────────────────────────────
export const acceptInvite = async (req: any, res: any) => {
  try {
    const { token, name, password } = req.body

    // ── Validate input ────────────────────────────────
    if (!token || !name || !password) {
      return res.status(400).json({
        error: 'Token, name and password are required'
      })
    }

    // ── Find the invite ───────────────────────────────
    const invite = await prisma.invite.findUnique({
      where: { token },
      include: { tenant: true }
    })

    if (!invite) {
      return res.status(404).json({
        error: 'Invalid invite link'
      })
    }

    // ── Check if already used ─────────────────────────
    if (invite.accepted) {
      return res.status(400).json({
        error: 'This invite has already been used'
      })
    }

    // ── Check if expired ──────────────────────────────
    if (new Date() > invite.expiresAt) {
      return res.status(400).json({
        error: 'This invite has expired. Please ask for a new one.'
      })
    }

    // ── Hash the password ─────────────────────────────
    const hashedPassword = await bcrypt.hash(password, 10)

    // ── Create user + mark invite accepted ────────────
    const { user } = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email: invite.email,
          password: hashedPassword,
          role: invite.role,
          tenantId: invite.tenantId
        }
      })

      await tx.invite.update({
        where: { id: invite.id },
        data: { accepted: true }
      })

      return { user }
    })

    return res.status(201).json({
      message: `Welcome to ${invite.tenant.name}! Your account has been created.`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error('Accept invite error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// GET PENDING INVITES
// GET /api/users/invites
// ─────────────────────────────────────────────────────
export const getPendingInvites = async (req: any, res: any) => {
  try {
    const { tenantId } = req.user

    const invites = await prisma.invite.findMany({
      where: {
        tenantId,
        accepted: false,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        expiresAt: true,
        invitedBy: {
          select: { name: true }
        }
      }
    })

    return res.status(200).json({ invites })

  } catch (error) {
    console.error('Get invites error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// CHANGE MEMBER ROLE
// PUT /api/users/:id/role
// ─────────────────────────────────────────────────────
export const changeMemberRole = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId, userId } = req.user
    const { role } = req.body

    const validRoles = ['ACCOUNTANT', 'VIEWER']
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        error: 'Role must be ACCOUNTANT or VIEWER'
      })
    }

    if (id === userId) {
      return res.status(400).json({
        error: 'You cannot change your own role'
      })
    }

    const member = await prisma.user.findFirst({
      where: { id, tenantId }
    })

    if (!member) {
      return res.status(404).json({ error: 'Member not found' })
    }

    if (member.role === 'OWNER') {
      return res.status(400).json({
        error: 'Cannot change the role of the workspace owner'
      })
    }

    const updatedMember = await prisma.user.update({
      where: { id },
      data: { role: role as any },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    })

    return res.status(200).json({
      message: 'Role updated successfully',
      member: updatedMember
    })

  } catch (error) {
    console.error('Change role error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// REMOVE MEMBER
// DELETE /api/users/:id
// ─────────────────────────────────────────────────────
export const removeMember = async (req: any, res: any) => {
  try {
    const { id } = req.params
    const { tenantId, userId } = req.user

    if (id === userId) {
      return res.status(400).json({
        error: 'You cannot remove yourself from the workspace'
      })
    }

    const member = await prisma.user.findFirst({
      where: { id, tenantId }
    })

    if (!member) {
      return res.status(404).json({ error: 'Member not found' })
    }

    if (member.role === 'OWNER') {
      return res.status(400).json({
        error: 'Cannot remove the workspace owner'
      })
    }

    await prisma.user.delete({ where: { id } })

    return res.status(200).json({
      message: `${member.name} has been removed from the workspace`
    })

  } catch (error) {
    console.error('Remove member error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ─────────────────────────────────────────────────────
// GET PROFILE
// GET /api/users/profile
// ─────────────────────────────────────────────────────
export const getProfile = async (req: any, res: any) => {
  try {
    const { userId } = req.user

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            plan: true
          }
        }
      }
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    return res.status(200).json({ user })

  } catch (error) {
    console.error('Get profile error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}