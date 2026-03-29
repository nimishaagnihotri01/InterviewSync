const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/i;

export const isAllowedOrigin = (origin, clientUrl, nodeEnv) => {
  if (!origin) {
    return true;
  }

  if (origin === clientUrl) {
    return true;
  }

  if (nodeEnv !== 'production' && localhostPattern.test(origin)) {
    return true;
  }

  return false;
};
