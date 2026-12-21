import { Schema, model } from 'mongoose';

export const TASK_TYPES = ['code-fix', 'spreadsheet', 'fact-check', 'phishing'] as const;
export type TaskType = (typeof TASK_TYPES)[number];

const missionSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    academy: { type: Schema.Types.ObjectId, ref: 'Academy', required: true, index: true },
    lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', index: true },
    title: { type: String, required: true },
    brief: { type: String, default: '' },
    instructions: { type: [String], default: [] },
    taskType: { type: String, enum: TASK_TYPES, required: true },
    skill: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    // Public data the student's browser needs to render the task.
    config: { type: Schema.Types.Mixed, default: {} },
    // Private assessment rubric (answers, tests). Never sent to clients: select:false.
    rubric: { type: Schema.Types.Mixed, select: false },
    hints: { type: [String], default: [] },
    passScore: { type: Number, default: 70 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Mission = model('Mission', missionSchema);
