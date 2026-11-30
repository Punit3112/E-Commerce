import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import userModel from '../models/userModel.js';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  return secret
};

const createToken = (payload, secret) =>
  jwt.sign(payload, secret, { expiresIn: '7d' });

const authConfigurationError = (res) =>
  res.status(503).json({ success: false, message: 'Authentication is not configured on the server' });

const invalidCredentials = (res) =>
  res.status(401).json({ success: false, message: 'Invalid email or password' });

const loginUser = async (req, res) => {
  const secret = getJwtSecret();
  if (!secret) return authConfigurationError(res);

  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!validator.isEmail(normalizedEmail)) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address' });
  }

  const user = await userModel.findOne({ email: normalizedEmail });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return invalidCredentials(res);
  }

  return res.json({
    success: true,
    token: createToken({ id: user._id.toString() }, secret)
  });
};

const registerUser = async (req, res) => {
  const secret = getJwtSecret();
  if (!secret) return authConfigurationError(res);

  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  if (!trimmedName) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }
  if (!validator.isEmail(normalizedEmail)) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address' });
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 8 characters and no more than 72 bytes'
    });
  }

  const existingUser = await userModel.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await userModel.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword
    });

    return res.status(201).json({
      success: true,
      token: createToken({ id: user._id.toString() }, secret)
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }
    throw error;
  }
};

const adminLogin = async (req, res) => {
  const secret = getJwtSecret();
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!secret || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return authConfigurationError(res);
  }

  const { email, password } = req.body ?? {};
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return invalidCredentials(res);
  }

  return res.json({
    success: true,
    token: createToken({ role: 'admin' }, secret)
  });
};

export { loginUser, registerUser, adminLogin };
