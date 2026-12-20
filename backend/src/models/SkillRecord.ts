import { Schema, model } from 'mongoose';

const skillRecordSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mission: { type: Schema.Types.ObjectId, ref: 'Mission', required: true },
    academy: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    skill: { type: String, required: true },
    score: { type: Number, required: true },
    evidence: { type: String, default: '' },
    verifyCode: { type: String, required: true, unique: true },
    achievedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

skillRecordSchema.index({ student: 1, mission: 1 }, { unique: true });

export const SkillRecord = model('SkillRecord', skillRecordSchema);
