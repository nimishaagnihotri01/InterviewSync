import { Interview } from '../models/Interview.js';
import { InterviewSession } from '../models/InterviewSession.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildUploadedAsset } from '../services/storageService.js';
import { attachRecordingAsset } from '../services/sessionService.js';

export const getSessionByInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.interviewId);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  const session = await InterviewSession.findOne({ interview: interview._id })
    .populate('chatLog')
    .populate('participants.user', 'firstName lastName email role')
    .lean();

  res.json({
    success: true,
    data: session,
  });
});

export const uploadRecording = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Recording file is required', 400);
  }

  const interview = await Interview.findById(req.params.interviewId);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  const asset = buildUploadedAsset(req.file);
  const session = await attachRecordingAsset({
    interviewId: interview._id,
    roomId: interview.roomId,
    asset,
    mediaType: req.body.mediaType || 'video',
  });

  res.status(201).json({
    success: true,
    data: session,
  });
});
