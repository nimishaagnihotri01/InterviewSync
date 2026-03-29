import cron from 'node-cron';

import { logger } from '../config/logger.js';
import { INTERVIEW_STATUS } from '../constants/interview.js';
import { Interview } from '../models/Interview.js';
import { createNotification } from './notificationService.js';
import { sendReminderEmail } from './emailService.js';

let reminderTask;

export const startReminderScheduler = (windowMinutes = 30) => {
  if (reminderTask) {
    return reminderTask;
  }

  reminderTask = cron.schedule('*/1 * * * *', async () => {
    const now = new Date();
    const threshold = new Date(now.getTime() + windowMinutes * 60 * 1000);

    const interviews = await Interview.find({
      status: INTERVIEW_STATUS.SCHEDULED,
      reminderSentAt: null,
      scheduledStartAt: {
        $gte: now,
        $lte: threshold,
      },
    })
      .populate('candidate', 'email firstName lastName')
      .populate('interviewer', 'firstName lastName')
      .lean();

    await Promise.all(
      interviews.map(async (interview) => {
        await createNotification({
          userId: interview.candidate._id,
          title: 'Interview starting soon',
          body: `${interview.title} starts within ${windowMinutes} minutes.`,
          type: 'reminder',
          link: `/interview/${interview.roomId}`,
        });

        await sendReminderEmail({
          email: interview.candidate.email,
          name: `${interview.candidate.firstName} ${interview.candidate.lastName}`,
          interviewTitle: interview.title,
          inviteLink: interview.invitationLink,
        });

        await Interview.updateOne(
          { _id: interview._id },
          { $set: { reminderSentAt: new Date() } },
        );
      }),
    );
  });

  logger.info('Reminder scheduler started', { windowMinutes });
  return reminderTask;
};
