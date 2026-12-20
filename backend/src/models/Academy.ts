import { Schema, model } from 'mongoose';

const academySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    tagline: { type: String, default: '' },
    icon: { type: String, default: '' },
    description: { type: String, default: '' },
    category: { type: String, enum: ['code', 'productivity', 'ai', 'cyber'], required: true },
    level: { type: String, default: 'Beginner' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Academy = model('Academy', academySchema);
