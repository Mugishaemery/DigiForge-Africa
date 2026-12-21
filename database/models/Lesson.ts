import { Schema, model } from 'mongoose';

const lessonSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    academy: { type: Schema.Types.ObjectId, ref: 'Academy', required: true, index: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    objectives: { type: [String], default: [] },
    minutes: { type: Number, default: 10 },
    order: { type: Number, default: 0 },
    // Lightweight content blocks keep lessons small (low-bandwidth friendly).
    blocks: { type: [Schema.Types.Mixed], default: [] },
  },
  { timestamps: true },
);

export const Lesson = model('Lesson', lessonSchema);
