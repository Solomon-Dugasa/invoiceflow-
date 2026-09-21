import jwt from 'jsonwebtoken'

/**
 * Platform Super Admin auth middleware
 * Separate from tenant `authenticate` — requires JWT with type: "platform"
 */

export const authenticatePlatform = (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'No token provided',
      })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any

    if (decoded?.type !== 'platform' || decoded?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        error: 'Platform admin access required',
      })
    }

    req.platformAdmin = {
      adminId: decoded.adminId,
      email: decoded.email,
      role: decoded.role,
      type: decoded.type,
    }

    next()
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired token',
    })
  }
}
