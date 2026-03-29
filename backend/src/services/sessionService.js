import { InterviewSession } from '../models/InterviewSession.js';

export const ensureInterviewSession = async (interview) => {
  if (interview.session?.roomId) {
    return interview.session;
  }

  const existing = await InterviewSession.findOne({ interview: interview._id });

  if (existing) {
    return existing;
  }

  return InterviewSession.create({
    interview: interview._id,
    roomId: interview.roomId,
  });
};

export const markSessionStarted = async (interview) => {
  const session = await ensureInterviewSession(interview);

  if (!session.startedAt) {
    session.startedAt = new Date();
    await session.save();
  }

  return session;
};

export const recordParticipantJoin = async (interview, user) => {
  const session = await markSessionStarted(interview);
  const existingParticipant = session.participants.find(
    (participant) =>
      participant.user?.toString() === user._id.toString() && !participant.leftAt,
  );

  if (!existingParticipant) {
    session.participants.push({
      user: user._id,
      name: user.fullName,
      role: user.role,
      joinedAt: new Date(),
    });
    await session.save();
  }

  return session;
};

export const recordParticipantLeave = async (interview, userId) => {
  const session = await ensureInterviewSession(interview);
  const participant = [...session.participants]
    .reverse()
    .find(
      (item) => item.user?.toString() === userId.toString() && !item.leftAt,
    );

  if (participant) {
    participant.leftAt = new Date();
    await session.save();
  }

  return session;
};

export const appendChatMessage = async (interviewId, messageId) =>
  InterviewSession.findOneAndUpdate(
    { interview: interviewId },
    { $push: { chatLog: messageId } },
    { new: true },
  );

export const recordCodeSnapshot = async ({
  interviewId,
  roomId,
  authorId,
  language,
  content,
  event,
}) =>
  InterviewSession.findOneAndUpdate(
    { interview: interviewId },
    {
      $push: {
        codeSnapshots: {
          timestamp: new Date(),
          language,
          content,
          author: authorId,
        },
        codeEvents: {
          ...event,
          author: authorId,
          timestamp: new Date(),
        },
      },
      $setOnInsert: {
        interview: interviewId,
        roomId,
      },
    },
    { new: true, upsert: true },
  );

export const recordWhiteboardEvent = async ({ interviewId, roomId, payload }) =>
  InterviewSession.findOneAndUpdate(
    { interview: interviewId },
    {
      $push: {
        whiteboardEvents: {
          ...payload,
          timestamp: new Date(),
        },
      },
      $setOnInsert: {
        interview: interviewId,
        roomId,
      },
    },
    { new: true, upsert: true },
  );

export const recordScreenShareEvent = async ({ interviewId, roomId, payload }) =>
  InterviewSession.findOneAndUpdate(
    { interview: interviewId },
    {
      $push: {
        screenShareEvents: {
          ...payload,
          timestamp: new Date(),
        },
      },
      $setOnInsert: {
        interview: interviewId,
        roomId,
      },
    },
    { new: true, upsert: true },
  );

export const attachRecordingAsset = async ({
  interviewId,
  roomId,
  asset,
  mediaType,
}) =>
  InterviewSession.findOneAndUpdate(
    { interview: interviewId },
    {
      $push: {
        mediaRecordings: {
          ...asset,
          type: mediaType,
          startedAt: new Date(),
        },
      },
      $setOnInsert: {
        interview: interviewId,
        roomId,
      },
    },
    { new: true, upsert: true },
  );

export const completeSession = async (interview) => {
  const session = await ensureInterviewSession(interview);

  if (!session.endedAt) {
    session.endedAt = new Date();
    if (session.startedAt) {
      session.durationSeconds = Math.round(
        (session.endedAt.getTime() - session.startedAt.getTime()) / 1000,
      );
    }
    await session.save();
  }

  return session;
};
