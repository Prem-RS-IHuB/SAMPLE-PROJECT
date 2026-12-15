import { Router } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth, signToken } from '../middleware/auth.js';

export const authRouter = Router();

const DEMO_USERS = [
  { id: 'usr_101', email: 'buyer@example.com', password: 'password123', role: 'customer' },
  { id: 'usr_admin', email: 'admin@example.com', password: 'admin123', role: 'admin' },
];

authRouter.post('/login', (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      throw new AppError(400, 'INVALID_CREDENTIALS_PAYLOAD', 'Email and password are required');
    }

    const user = DEMO_USERS.find((u) => u.email === email.toLowerCase());
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role }, 3600);

    res.status(200).json({
      token,
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.status(200).json({
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
    },
  });
});
