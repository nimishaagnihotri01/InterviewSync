import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    name: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    leftAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

const codeSnapshotSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    language: { type: String, default: 'javascript' },
    content: { type: String, default: '' },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { _id: false },
);

const assetSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['video', 'screen', 'audio'], required: true },
    url: { type: String, default: '' },
    storageKey: { type: String, default: '' },
    sizeBytes: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
  },
  { _id: false },
);

const interviewSessionSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      unique: true,
    },
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
    codeSnapshots: {
      type: [codeSnapshotSchema],
      default: [],
    },
    codeEvents: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    whiteboardEvents: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    screenShareEvents: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    mediaRecordings: {
      type: [assetSchema],
      default: [],
    },
    chatLog: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message',
      },
    ],
    metrics: {
      reconnectCount: { type: Number, default: 0 },
      avgLatencyMs: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

export const InterviewSession = mongoose.model(
  'InterviewSession',
  interviewSessionSchema,
);
