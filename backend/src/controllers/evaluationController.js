import { INTERVIEW_STATUS, RESULT_VISIBILITY } from '../constants/interview.js';
import { ROLES } from '../constants/roles.js';
import { Evaluation } from '../models/Evaluation.js';
import { Interview } from '../models/Interview.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

export const submitEvaluation = asyncHandler(async (req, res) => {
  const {
    interviewId,
    candidateId,
    overallScore,
    rubric = {},
    recommendation,
    strengths = [],
    weaknesses = [],
    notes = '',
    shareWithCandidate = true,
  } = req.body;

  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  if (
    req.user.role !== ROLES.ADMIN &&
    interview.interviewer.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Only the assigned interviewer can evaluate this interview', 403);
  }

  const evaluation = await Evaluation.findOneAndUpdate(
    { interview: interviewId },
    {
      interview: interviewId,
      candidate: candidateId,
      interviewer: req.user._id,
      overallScore,
      rubric,
      recommendation,
      strengths,
      weaknesses,
      notes,
      submittedAt: new Date(),
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    },
  );

  interview.evaluation = evaluation._id;
  interview.status = INTERVIEW_STATUS.COMPLETED;
  interview.resultVisibility = shareWithCandidate
    ? RESULT_VISIBILITY.SHARED
    : RESULT_VISIBILITY.PRIVATE;
  await interview.save();

  if (shareWithCandidate) {
    await createNotification({
      userId: candidateId,
      title: 'Interview feedback available',
      body: `Your feedback for ${interview.title} is ready to review.`,
      type: 'result',
      link: `/results/${interview._id}`,
      metadata: { interviewId: interview._id, evaluationId: evaluation._id },
    });
  }

  res.status(201).json({
    success: true,
    data: evaluation,
  });
});

export const getInterviewEvaluation = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.interviewId);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  const isCandidate = req.user.role === ROLES.CANDIDATE;
  const candidateCanView =
    isCandidate &&
    interview.candidate.toString() === req.user._id.toString() &&
    interview.resultVisibility === RESULT_VISIBILITY.SHARED;

  const canView =
    candidateCanView ||
    req.user.role === ROLES.ADMIN ||
    interview.interviewer.toString() === req.user._id.toString();

  if (!canView) {
    throw new AppError('You do not have access to this evaluation', 403);
  }

  const evaluation = await Evaluation.findOne({ interview: interview._id })
    .populate('candidate', 'firstName lastName email')
    .populate('interviewer', 'firstName lastName email');

  res.json({
    success: true,
    data: evaluation,
  });
});

export const getCandidateEvaluations = asyncHandler(async (req, res) => {
  const candidateId =
    req.user.role === ROLES.CANDIDATE ? req.user._id : req.params.candidateId;

  if (
    req.user.role === ROLES.CANDIDATE &&
    req.params.candidateId &&
    req.params.candidateId !== req.user._id.toString()
  ) {
    throw new AppError('You can only access your own evaluations', 403);
  }

  const evaluations = await Evaluation.find({ candidate: candidateId })
    .sort({ submittedAt: -1 })
    .populate('interview', 'title roleTitle scheduledStartAt resultVisibility')
    .populate('interviewer', 'firstName lastName');

  res.json({
    success: true,
    data: evaluations,
  });
});
