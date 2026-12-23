import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    teacherNote: { type: { message: String, from: String, missionId: String, sentAt: Date }, default: undefined },
    role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
    preferredLanguage: { type: String, enum: ['en', 'rw'], default: 'en' },
  },
  { timestamps: true },
);

export const User = model('User', userSchema);

export function publicUser(u: { _id: unknown; name: string; email: string; role: string; preferredLanguage: string }) {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    preferredLanguage: u.preferredLanguage,
  };
}
