import { asyncHandler } from '../utils/asyncHandler.js';
import { runCode } from '../services/codeRunnerService.js';

export const executeCode = asyncHandler(async (req, res) => {
  const execution = await runCode(req.body);

  res.json({
    success: true,
    data: execution,
  });
});
