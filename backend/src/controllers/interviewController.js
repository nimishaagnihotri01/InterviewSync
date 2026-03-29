import crypto from 'crypto';

import { INTERVIEW_STATUS } from '../constants/interview.js';
import { ROLES } from '../constants/roles.js';
import { Interview } from '../models/Interview.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildInviteLink } from '../utils/buildInviteLink.js';
import {
  generateInvitationToken,
  generateRoomId,
} from '../utils/generateRoomId.js';
import { sendInterviewInvitation } from '../services/emailService.js';
import { createNotification } from '../services/notificationService.js';
import {
  completeSession,
  ensureInterviewSession,
  markSessionStarted,
} from '../services/sessionService.js';

const interviewPopulation = [
  { path: 'candidate', select: 'firstName lastName email title avatarUrl status' },
  { path: 'interviewer', select: 'firstName lastName email title avatarUrl' },
  { path: 'company', select: 'name slug primaryColor' },
  { path: 'evaluation' },
  { path: 'session' },
];

const resolveId = (value) => value?._id ?? value;

const canAccessInterview = (interview, user, inviteToken) => {
  if (inviteToken && inviteToken === interview.invitationToken) {
    return true;
  }

  if (!user) {
    return false;
  }

  if (user.role === ROLES.ADMIN) {
    return true;
  }

  return [interview.candidate, interview.interviewer, interview.scheduledBy]
    .map(resolveId)
    .filter(Boolean)
    .some((id) => id.toString() === user._id.toString());
};

const buildFallbackNamesFromEmail = (email) => {
  const localPart = email.split('@')[0];
  const cleaned = localPart.replace(/[^a-zA-Z]/g, ' ').trim() || 'Candidate';
  const [firstName = 'Candidate', lastName = 'User'] = cleaned.split(/\s+/);

  return { firstName, lastName };
};

const findOrInviteCandidate = async ({ email, firstName, lastName }) => {
  const existing = await User.findOne({ email });

  if (existing) {
    return existing;
  }

  const fallback = buildFallbackNamesFromEmail(email);

  return User.create({
    email,
    firstName: firstName || fallback.firstName,
    lastName: lastName || fallback.lastName,
    password: crypto.randomUUID(),
    role: ROLES.CANDIDATE,
    status: 'invited',
  });
};

export const createInterview = asyncHandler(async (req, res) => {
  const {
    title,
    roleTitle,
    description = '',
    candidateEmail,
    candidateFirstName,
    candidateLastName,
    interviewerId,
    scheduledStartAt,
    durationMinutes,
    timeZone = 'UTC',
    difficulty = 'intermediate',
    languages = ['javascript'],
    codingPrompt = '',
    notes = '',
  } = req.body;

  const [candidate, interviewer] = await Promise.all([
    findOrInviteCandidate({
      email: candidateEmail,
      firstName: candidateFirstName,
      lastName: candidateLastName,
    }),
    interviewerId
      ? User.findById(interviewerId)
      : Promise.resolve(req.user),
  ]);

  if (!interviewer || ![ROLES.INTERVIEWER, ROLES.ADMIN].includes(interviewer.role)) {
    throw new AppError('Assigned interviewer is invalid', 422);
  }

  const roomId = generateRoomId();
  const invitationToken = generateInvitationToken();
  const startDate = new Date(scheduledStartAt);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const invitationLink = buildInviteLink(roomId, invitationToken);

  const interview = await Interview.create({
    company: req.user.company ?? null,
    title,
    roleTitle,
    description,
    difficulty,
    scheduledBy: req.user._id,
    interviewer: interviewer._id,
    candidate: candidate._id,
    roomId,
    invitationToken,
    invitationLink,
    scheduledStartAt: startDate,
    scheduledEndAt: endDate,
    durationMinutes,
    timeZone,
    languages,
    codingPrompt,
    notes,
    status: INTERVIEW_STATUS.SCHEDULED,
  });

  const session = await ensureInterviewSession(interview);
  interview.session = session._id;
  await interview.save({ validateBeforeSave: false });

  await Promise.all([
    createNotification({
      userId: candidate._id,
      title: 'New interview invitation',
      body: `${title} has been scheduled for you.`,
      type: 'invite',
      link: `/interview/${roomId}`,
      metadata: { interviewId: interview._id },
    }),
    createNotification({
      userId: interviewer._id,
      title: 'Interview scheduled',
      body: `${candidate.firstName} ${candidate.lastName} was added to ${title}.`,
      type: 'system',
      link: `/recruiter`,
      metadata: { interviewId: interview._id },
    }),
    sendInterviewInvitation({
      candidateEmail,
      candidateName: `${candidate.firstName} ${candidate.lastName}`,
      interviewerName:
        interviewer.fullName ?? `${interviewer.firstName} ${interviewer.lastName}`,
      interviewTitle: title,
      inviteLink: invitationLink,
      scheduledStartAt: startDate,
    }),
  ]);

  const populatedInterview = await Interview.findById(interview._id).populate(
    interviewPopulation,
  );

  res.status(201).json({
    success: true,
    data: populatedInterview,
  });
});

export const getMyInterviews = asyncHandler(async (req, res) => {
  const query = {};

  if (req.user.role === ROLES.CANDIDATE) {
    query.candidate = req.user._id;
  } else if (req.user.role === ROLES.INTERVIEWER) {
    query.$or = [{ interviewer: req.user._id }, { scheduledBy: req.user._id }];
  } else if (req.user.company) {
    query.company = req.user.company;
  }

  if (req.query.status) {
    query.status = req.query.status;
  }

  const interviews = await Interview.find(query)
    .sort({ scheduledStartAt: 1 })
    .populate(interviewPopulation);

  res.json({
    success: true,
    data: interviews,
  });
});

export const getInterviewById = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).populate(interviewPopulation);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  if (!canAccessInterview(interview, req.user)) {
    throw new AppError('You do not have access to this interview', 403);
  }

  res.json({
    success: true,
    data: interview,
  });
});

export const getInterviewByRoom = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ roomId: req.params.roomId }).populate(
    interviewPopulation,
  );

  if (!interview) {
    throw new AppError('Interview room not found', 404);
  }

  const inviteToken = req.query.invite;

  if (!canAccessInterview(interview, req.user, inviteToken)) {
    throw new AppError('You do not have access to this interview room', 403);
  }

  res.json({
    success: true,
    data: interview,
  });
});

export const getInterviewByInvite = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({
    invitationToken: req.params.invitationToken,
  }).populate(interviewPopulation);

  if (!interview) {
    throw new AppError('Invitation link is invalid or expired', 404);
  }

  res.json({
    success: true,
    data: interview,
  });
});

export const updateInterviewStatus = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }

  if (!canAccessInterview(interview, req.user)) {
    throw new AppError('You do not have access to update this interview', 403);
  }

  interview.status = req.body.status;
  await interview.save();

  if (interview.status === INTERVIEW_STATUS.LIVE) {
    await markSessionStarted(interview);
  }

  if (interview.status === INTERVIEW_STATUS.COMPLETED) {
    await completeSession(interview);
  }

  const populatedInterview = await Interview.findById(interview._id).populate(
    interviewPopulation,
  );

  res.json({
    success: true,
    data: populatedInterview,
  });
});
