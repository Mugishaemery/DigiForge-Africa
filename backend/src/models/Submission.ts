import { Schema, model } from 'mongoose';

const feedbackSchema = new Schema(
  {
    id: String,
    label: String,
    correct: Boolean,
    message: String,
  },
  { _id: false },
);

const submissionSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mission: { type: Schema.Types.ObjectId, ref: 'Mission', required: true },
    answer: { type: Schema.Types.Mixed },
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    attempt: { type: Number, default: 1 },
    feedback: { type: [feedbackSchema], default: [] },
  },
  { timestamps: true },
);

submissionSchema.index({ student: 1, mission: 1, createdAt: -1 });
submissionSchema.index({ mission: 1 });

export const Submission = model('Submission', submissionSchema);
