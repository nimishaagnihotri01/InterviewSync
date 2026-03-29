import path from 'path';

import { env } from '../config/env.js';

export const buildUploadedAsset = (file) => ({
  storageKey: file.filename,
  sizeBytes: file.size,
  url: `${env.appBaseUrl}/uploads/${path.basename(file.filename)}`,
});
