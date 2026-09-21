import jwt from 'jsonwebtoken'

// AUTH MIDDLEWARE

export const authenticate = (req, res, next) => {
  try {
    // ── Get token from header ─────────────────────────
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'No token provided'
      })
    }

    // ── Extract the token ─────────────────────────────
    const token = authHeader.split(' ')[1]

    // ── Verify the token ──────────────────────────────
    // If invalid or expired, this throws an error
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any

    // Platform Super Admin tokens must not access tenant routes
    if (decoded?.type === 'platform') {
      return res.status(403).json({
        error: 'Tenant access required'
      })
    }

    // ── Attach user info to request ───────────────────
    // Now any controller can access req.user
    req.user = decoded

    // ── Move to the next handler ──────────────────────
    next()

  } catch (error) {
    return res.status(401).json({
      error: 'Invalid or expired token'
    })
  }
}


// ROLE MIDDLEWARE

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action'
      })
    }
    next()
  }
}