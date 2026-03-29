import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      unique: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    rubric: {
      problemSolving: { type: Number, min: 0, max: 10, default: 0 },
      communication: { type: Number, min: 0, max: 10, default: 0 },
      coding: { type: Number, min: 0, max: 10, default: 0 },
      testing: { type: Number, min: 0, max: 10, default: 0 },
      systemDesign: { type: Number, min: 0, max: 10, default: 0 },
      collaboration: { type: Number, min: 0, max: 10, default: 0 },
    },
    recommendation: {
      type: String,
      enum: ['strong_yes', 'yes', 'no', 'strong_no'],
      required: true,
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

export const Evaluation = mongoose.model('Evaluation', evaluationSchema);
