import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { TeamMemberModel, type ITeamMember } from '@/models/team-member';
import type { TeamMemberRecord } from '@/types/pages';

function mapTeamMember(doc: ITeamMember): TeamMemberRecord {
  return {
    id: doc.memberId,
    name: doc.name,
    role: doc.role,
    departmentId: doc.departmentId,
    ...(doc.portraitUrl ? { portraitUrl: doc.portraitUrl } : {}),
    status: doc.publicationStatus,
  };
}

export async function listPublishedTeamMembers(): Promise<TeamMemberRecord[]> {
  await connectToDatabase();
  const docs = await TeamMemberModel.find({ publicationStatus: 'published' })
    .sort({ displayOrder: 1 })
    .lean<ITeamMember[]>()
    .exec();
  return docs.map(mapTeamMember);
}
