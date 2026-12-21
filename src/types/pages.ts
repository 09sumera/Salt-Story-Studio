import type { ServiceSlug } from '@/types/content';

export interface CoreValue {
  id: string;
  name: string;
  note: string;
}

export interface TeamDepartment {
  id: string;
  name: string;
  index: string;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  departmentId: string;
  portraitUrl?: string;
  status: 'draft' | 'published';
}

export interface ProcessStage {
  id: string;
  number: string;
  name: string;
  description: string;
  prompt: string;
}

export interface IndustryRecord {
  id: string;
  name: string;
  introduction: string;
  considerations: string;
  serviceSlugs: readonly ServiceSlug[];
}
