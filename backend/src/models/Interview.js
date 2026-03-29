import mongoose from 'mongoose';

import {
  INTERVIEW_DIFFICULTY,
  INTERVIEW_STATUS,
  LANGUAGE_OPTIONS,
  RESULT_VISIBILITY,
} from '../constants/interview.js';

const interviewSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    roleTitle: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: Object.values(INTERVIEW_DIFFICULTY),
      default: INTERVIEW_DIFFICULTY.INTERMEDIATE,
    },
    status: {
      type: String,
      enum: Object.values(INTERVIEW_STATUS),
      default: INTERVIEW_STATUS.SCHEDULED,
      index: true,
    },
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    invitationToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    scheduledStartAt: {
      type: Date,
      required: true,
      index: true,
    },
    scheduledEndAt: {
      type: Date,
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 15,
    },
    timeZone: {
      type: String,
      default: 'UTC',
    },
    languages: {
      type: [String],
      enum: LANGUAGE_OPTIONS,
      default: ['javascript'],
    },
    codingPrompt: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    reminderSentAt: {
      type: Date,
      default: null,
    },
    resultVisibility: {
      type: String,
      enum: Object.values(RESULT_VISIBILITY),
      default: RESULT_VISIBILITY.PRIVATE,
    },
    invitationLink: {
      type: String,
      default: '',
    },
    evaluation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evaluation',
      default: null,
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      default: null,
    },
  },
  { timestamps: true },
);

interviewSchema.index({ interviewer: 1, scheduledStartAt: 1 });
interviewSchema.index({ candidate: 1, scheduledStartAt: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);
