import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { getMissingCloudinaryVars } from '@/lib/cloudinary';
import { connectToDatabase } from '@/lib/db';
import {
  ArticleModel,
  FaqModel,
  IndustryModel,
  MediaModel,
  ProjectModel,
  ServiceModel,
  TeamMemberModel,
} from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  try {
    await connectToDatabase();
    const [
      services,
      projectsTotal,
      projectsPublished,
      projectsDraft,
      articlesTotal,
      articlesPublished,
      industries,
      teamMembers,
      faqs,
      media,
    ] = await Promise.all([
      ServiceModel.countDocuments(),
      ProjectModel.countDocuments(),
      ProjectModel.countDocuments({ publicationStatus: 'published' }),
      ProjectModel.countDocuments({ publicationStatus: 'draft' }),
      ArticleModel.countDocuments(),
      ArticleModel.countDocuments({ publicationStatus: 'published' }),
      IndustryModel.countDocuments(),
      TeamMemberModel.countDocuments(),
      FaqModel.countDocuments(),
      MediaModel.countDocuments(),
    ]);

    const serviceDocs = await ServiceModel.find({}).select('deliverables').lean().exec();
    const deliverables = serviceDocs.reduce((sum, s) => sum + (s.deliverables?.length ?? 0), 0);

    return NextResponse.json(
      {
        ok: true,
        stats: {
          services,
          deliverables,
          projects: { total: projectsTotal, published: projectsPublished, draft: projectsDraft },
          articles: { total: articlesTotal, published: articlesPublished },
          industries,
          teamMembers,
          faqs,
          media,
        },
        cloudinary: {
          configured: getMissingCloudinaryVars().length === 0,
          missingVars: getMissingCloudinaryVars(),
        },
      },
      { status: 200, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[admin:stats]', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Failed to load stats.' }, { status: 503 });
  }
}
