import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { IndustryModel, type IIndustry } from '@/models/industry';
import type { IndustryRecord } from '@/types/pages';

function mapIndustry(doc: IIndustry): IndustryRecord {
  return {
    id: doc.industryId,
    name: doc.name,
    introduction: doc.introduction,
    considerations: doc.considerations,
    serviceSlugs: [...doc.serviceSlugs],
  };
}

export async function listPublishedIndustries(): Promise<IndustryRecord[]> {
  await connectToDatabase();
  const docs = await IndustryModel.find({ publicationStatus: 'published' })
    .sort({ displayOrder: 1 })
    .lean<IIndustry[]>()
    .exec();
  return docs.map(mapIndustry);
}
