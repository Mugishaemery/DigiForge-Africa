import { Schema, model } from 'mongoose';

const progressSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

progressSchema.index({ student: 1, lesson: 1 }, { unique: true });

export const Progress = model('Progress', progressSchema);
