import mongoose, { Schema, type Model } from 'mongoose';
import type { CoreValue, ProcessStage, TeamDepartment } from '@/types/pages';

export interface ISiteSettings {
  key: string;
  name: string;
  tagline: string;
  descriptor: string;
  location: string;
  navigation: { label: string; href: string }[];
  footerNavigation: { label: string; href: string }[];
  socials: { label: string; href: string | null }[];
  about: {
    hero: { title: string; introduction: string };
    story: { thesis: string; paragraphs: string[] };
    whySalt: { title: string; body: string };
    missionVision: { approvalStatus: string; mission: string; vision: string };
    philosophy: { title: string; body: string };
    founder: { name: string; role: string; note: string[]; portraitStatus: string };
  };
  coreValues: CoreValue[];
  teamDepartments: TeamDepartment[];
  processStages: ProcessStage[];
  seoDefaults: {
    title: string;
    description: string;
  };
}

const navItemSchema = new Schema(
  { label: { type: String, required: true }, href: { type: String, required: true } },
  { _id: false },
);

const socialSchema = new Schema(
  { label: { type: String, required: true }, href: { type: String, default: null } },
  { _id: false },
);

const coreValueSchema = new Schema<CoreValue>(
  { id: { type: String, required: true }, name: { type: String, required: true }, note: { type: String, required: true } },
  { _id: false },
);

const departmentSchema = new Schema<TeamDepartment>(
  { id: { type: String, required: true }, name: { type: String, required: true }, index: { type: String, required: true } },
  { _id: false },
);

const processStageSchema = new Schema<ProcessStage>(
  {
    id: { type: String, required: true },
    number: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    prompt: { type: String, required: true },
  },
  { _id: false },
);

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    descriptor: { type: String, required: true },
    location: { type: String, required: true },
    navigation: { type: [navItemSchema], required: true, default: [] },
    footerNavigation: { type: [navItemSchema], required: true, default: [] },
    socials: { type: [socialSchema], required: true, default: [] },
    about: {
      hero: { title: { type: String, required: true }, introduction: { type: String, required: true } },
      story: { thesis: { type: String, required: true }, paragraphs: { type: [String], required: true } },
      whySalt: { title: { type: String, required: true }, body: { type: String, required: true } },
      missionVision: {
        approvalStatus: { type: String, required: true },
        mission: { type: String, required: true },
        vision: { type: String, required: true },
      },
      philosophy: { title: { type: String, required: true }, body: { type: String, required: true } },
      founder: {
        name: { type: String, required: true },
        role: { type: String, required: true },
        note: { type: [String], required: true },
        portraitStatus: { type: String, required: true },
      },
    },
    coreValues: { type: [coreValueSchema], required: true, default: [] },
    teamDepartments: { type: [departmentSchema], required: true, default: [] },
    processStages: { type: [processStageSchema], required: true, default: [] },
    seoDefaults: {
      title: { type: String, required: true },
      description: { type: String, required: true },
    },
  },
  { timestamps: true, versionKey: false, collection: 'site_settings' },
);

export const SiteSettingsModel: Model<ISiteSettings> =
  (mongoose.models.SiteSettings as Model<ISiteSettings> | undefined) ??
  mongoose.model<ISiteSettings>('SiteSettings', siteSettingsSchema, 'site_settings');
