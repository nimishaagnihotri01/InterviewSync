import { asyncHandler } from '../utils/asyncHandler.js';
import {
  analyzeCandidateCode,
  coachInterviewResponse,
  generateQuestions,
  suggestHint,
} from '../services/aiAssistantService.js';

export const generateInterviewQuestions = asyncHandler(async (req, res) => {
  const result = await generateQuestions(req.body);

  res.json({
    success: true,
    data: result,
  });
});

export const generateHint = asyncHandler(async (req, res) => {
  const result = await suggestHint(req.body);

  res.json({
    success: true,
    data: result,
  });
});

export const analyzeCode = asyncHandler(async (req, res) => {
  const result = await analyzeCandidateCode(req.body);

  res.json({
    success: true,
    data: result,
  });
});

export const coachInterview = asyncHandler(async (req, res) => {
  const result = await coachInterviewResponse(req.body);

  res.json({
    success: true,
    data: result,
  });
});
