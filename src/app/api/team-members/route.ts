import { listPublishedTeamMembers } from '@/lib/repositories/team-members';
import { handleApiError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const members = await listPublishedTeamMembers();
    return jsonOk({ ok: true, data: members, meta: { count: members.length } });
  } catch (error) {
    return handleApiError(error, 'team-members');
  }
}
