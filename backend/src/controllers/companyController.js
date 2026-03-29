import { Company } from '../models/Company.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const toSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const listCompanies = asyncHandler(async (_req, res) => {
  const companies = await Company.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    data: companies,
  });
});

export const createCompany = asyncHandler(async (req, res) => {
  const company = await Company.create({
    ...req.body,
    slug: req.body.slug || toSlug(req.body.name),
  });

  res.status(201).json({
    success: true,
    data: company,
  });
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    data: company,
  });
});
