import { env } from '../config/env.js';

export const buildInviteLink = (roomId, invitationToken) =>
  `${env.clientUrl}/interview/${roomId}?invite=${invitationToken}`;
