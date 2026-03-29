import crypto from 'crypto';

export const generateRoomId = () =>
  `room_${crypto.randomBytes(4).toString('hex')}_${Date.now().toString(36)}`;

export const generateInvitationToken = () => crypto.randomUUID();
