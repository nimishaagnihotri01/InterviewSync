import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    domain: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    size: {
      type: String,
      enum: ['startup', 'mid-market', 'enterprise'],
      default: 'startup',
    },
    industry: {
      type: String,
      default: 'Software',
    },
    plan: {
      type: String,
      enum: ['free', 'growth', 'enterprise'],
      default: 'growth',
    },
    primaryColor: {
      type: String,
      default: '#1F7AE0',
    },
    admins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true },
);

export const Company = mongoose.model('Company', companySchema);
