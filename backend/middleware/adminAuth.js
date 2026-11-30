import jwt from 'jsonwebtoken';

const adminAuth = (req, res, next) => {
  const secret = process.env.JWT_SECRET;
  const authorization = req.headers.authorization;

  if (!secret || !authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Admin authentication required' });
  }

  try {
    const token = authorization.slice(7);
    const payload = jwt.verify(token, secret);
    if (typeof payload !== 'object' || payload.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export default adminAuth;
