import nodemailer from 'nodemailer';

import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let transport;

const getTransport = async () => {
  if (transport) {
    return transport;
  }

  if (!env.smtpHost || !env.smtpUser) {
    transport = nodemailer.createTransport({
      jsonTransport: true,
    });

    return transport;
  }

  transport = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });

  return transport;
};

export const sendMail = async ({ to, subject, text, html }) => {
  const mailer = await getTransport();
  const response = await mailer.sendMail({
    from: env.emailFrom,
    to,
    subject,
    text,
    html,
  });

  logger.info('Mail queued', {
    to,
    subject,
    messageId: response.messageId,
  });

  return response;
};

export const sendInterviewInvitation = async ({
  candidateEmail,
  candidateName,
  interviewerName,
  interviewTitle,
  inviteLink,
  scheduledStartAt,
}) => {
  const subject = `Interview invitation: ${interviewTitle}`;
  const text = [
    `Hi ${candidateName},`,
    '',
    `${interviewerName} invited you to an InterviewSync technical interview.`,
    `Interview: ${interviewTitle}`,
    `Scheduled: ${new Date(scheduledStartAt).toUTCString()}`,
    `Join link: ${inviteLink}`,
  ].join('\n');

  return sendMail({
    to: candidateEmail,
    subject,
    text,
    html: `
      <p>Hi ${candidateName},</p>
      <p>${interviewerName} invited you to an InterviewSync technical interview.</p>
      <p><strong>Interview:</strong> ${interviewTitle}</p>
      <p><strong>Scheduled:</strong> ${new Date(scheduledStartAt).toUTCString()}</p>
      <p><a href="${inviteLink}">Join your interview room</a></p>
    `,
  });
};

export const sendReminderEmail = async ({ email, name, interviewTitle, inviteLink }) =>
  sendMail({
    to: email,
    subject: `Interview reminder: ${interviewTitle}`,
    text: `Hi ${name}, your interview starts soon. Join here: ${inviteLink}`,
    html: `<p>Hi ${name}, your interview starts soon.</p><p><a href="${inviteLink}">Join interview</a></p>`,
  });
