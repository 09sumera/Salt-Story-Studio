import mongoose, { Schema, type Model } from 'mongoose';
import type { ContentStatus } from '@/types/content';

export interface ITeamMember {
  memberId: string;
  name: string;
  role: string;
  departmentId: string;
  bio?: string;
  portraitUrl?: string;
  cloudinaryPublicId?: string;
  displayOrder: number;
  publicationStatus: ContentStatus;
}

const teamMemberSchema = new Schema<ITeamMember>(
  {
    memberId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    departmentId: { type: String, required: true, trim: true },
    bio: { type: String, trim: true },
    portraitUrl: { type: String, trim: true },
    cloudinaryPublicId: { type: String, trim: true },
    displayOrder: { type: Number, required: true, default: 0 },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'draft', required: true },
  },
  { timestamps: true, versionKey: false, collection: 'team_members' },
);

teamMemberSchema.index({ publicationStatus: 1, displayOrder: 1 });

export const TeamMemberModel: Model<ITeamMember> =
  (mongoose.models.TeamMember as Model<ITeamMember> | undefined) ??
  mongoose.model<ITeamMember>('TeamMember', teamMemberSchema, 'team_members');
