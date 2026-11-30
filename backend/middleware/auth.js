import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'

const authUser = (req, res, next) => {
  const secret = process.env.JWT_SECRET
  const authorization = req.headers.authorization

  if (!secret || !authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(authorization.slice(7), secret)
    if (
      typeof payload !== 'object' ||
      typeof payload.id !== 'string' ||
      !mongoose.isValidObjectId(payload.id)
    ) {
      return res.status(401).json({ success: false, message: 'Invalid authentication token' })
    }

    req.userId = payload.id
    return next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

export default authUser
