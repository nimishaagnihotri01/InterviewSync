import { Company } from '../models/Company.js';
import { Evaluation } from '../models/Evaluation.js';
import { Interview } from '../models/Interview.js';
import { InterviewSession } from '../models/InterviewSession.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAnalytics = asyncHandler(async (_req, res) => {
  const [users, companies, interviews, evaluations, monthlyInterviews] =
    await Promise.all([
      User.countDocuments(),
      Company.countDocuments(),
      Interview.countDocuments(),
      Evaluation.countDocuments(),
      Interview.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

  res.json({
    success: true,
    data: {
      totals: {
        users,
        companies,
        interviews,
        evaluations,
      },
      monthlyInterviews,
    },
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).populate('company').sort({ createdAt: -1 });

  res.json({
    success: true,
    data: users,
  });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  await Promise.all([
    Evaluation.deleteMany({ interview: interview._id }),
    Message.deleteMany({ interview: interview._id }),
    InterviewSession.deleteMany({ interview: interview._id }),
    Interview.deleteOne({ _id: interview._id }),
  ]);

  res.status(204).send();
});
