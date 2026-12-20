import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/environment';
import { requireAuth, signToken, Role } from '../middleware/auth';
import { publicUser, User } from '../models/User';
import { asyncHandler, HttpError } from '../utils/http';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'must be at least 8 characters').max(100),
  preferredLanguage: z.enum(['en', 'rw']).default('en'),
  role: z.enum(['student', 'teacher']).default('student'),
  inviteCode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(100),
});

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    if (data.role === 'teacher' && data.inviteCode !== env.teacherInviteCode) {
      throw new HttpError(403, 'Invalid teacher invite code');
    }
    if (await User.exists({ email: data.email })) {
      throw new HttpError(409, 'An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      preferredLanguage: data.preferredLanguage,
    });
    res.status(201).json({ token: signToken({ id: String(user._id), role: user.role as Role }), user: publicUser(user) });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    const ok = user ? await bcrypt.compare(data.password, user.passwordHash) : false;
    if (!user || !ok) throw new HttpError(401, 'Incorrect email or password');
    res.json({ token: signToken({ id: String(user._id), role: user.role as Role }), user: publicUser(user) });
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user!.id);
    if (!user) throw new HttpError(401, 'Account no longer exists');
    res.json({ user: publicUser(user) });
  }),
);

export default router;
