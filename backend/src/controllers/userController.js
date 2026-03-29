import { INTERVIEW_STATUS } from '../constants/interview.js';
import { ROLES } from '../constants/roles.js';
import { Evaluation } from '../models/Evaluation.js';
import { Interview } from '../models/Interview.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const average = (numbers) =>
  numbers.length
    ? Math.round(numbers.reduce((total, value) => total + value, 0) / numbers.length)
    : 0;

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('company');

  res.json({
    success: true,
    data: user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'firstName',
    'lastName',
    'title',
    'timezone',
    'skills',
    'interviewPreferences',
    'avatarUrl',
    'candidateProfile',
    'interviewerProfile',
  ];

  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([key]) => allowedFields.includes(key)),
  );

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).populate('company');

  res.json({
    success: true,
    data: user,
  });
});

export const getDashboard = asyncHandler(async (req, res) => {
  if (req.user.role === ROLES.CANDIDATE) {
    const [upcomingInterviews, completedInterviews, evaluations] = await Promise.all([
      Interview.find({
        candidate: req.user._id,
        status: { $in: [INTERVIEW_STATUS.SCHEDULED, INTERVIEW_STATUS.LIVE] },
      })
        .sort({ scheduledStartAt: 1 })
        .limit(5)
        .populate('interviewer', 'firstName lastName title'),
      Interview.countDocuments({
        candidate: req.user._id,
        status: INTERVIEW_STATUS.COMPLETED,
      }),
      Evaluation.find({ candidate: req.user._id }).select('overallScore recommendation'),
    ]);

    return res.json({
      success: true,
      data: {
        role: req.user.role,
        stats: {
          upcomingInterviews: upcomingInterviews.length,
          completedInterviews,
          averageScore: average(evaluations.map((item) => item.overallScore)),
          totalEvaluations: evaluations.length,
        },
        upcomingInterviews,
        recentEvaluations: evaluations.slice(0, 5),
      },
    });
  }

  const interviewQuery =
    req.user.role === ROLES.ADMIN
      ? {}
      : {
          $or: [{ interviewer: req.user._id }, { scheduledBy: req.user._id }],
        };

  const evaluationQuery =
    req.user.role === ROLES.ADMIN ? {} : { interviewer: req.user._id };

  const [upcomingInterviews, completedInterviews, evaluations] = await Promise.all([
    Interview.find({
      ...interviewQuery,
      status: { $in: [INTERVIEW_STATUS.SCHEDULED, INTERVIEW_STATUS.LIVE] },
    })
      .sort({ scheduledStartAt: 1 })
      .limit(6)
      .populate('candidate', 'firstName lastName title'),
    Interview.countDocuments({
      ...interviewQuery,
      status: INTERVIEW_STATUS.COMPLETED,
    }),
    Evaluation.find(evaluationQuery).select('overallScore recommendation'),
  ]);

  return res.json({
    success: true,
    data: {
      role: req.user.role,
      stats: {
        upcomingInterviews: upcomingInterviews.length,
        completedInterviews,
        averageScore: average(evaluations.map((item) => item.overallScore)),
        evaluationsSubmitted: evaluations.length,
      },
      upcomingInterviews,
    },
  });
});
