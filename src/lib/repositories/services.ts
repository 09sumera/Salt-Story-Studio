import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { ServiceModel, type IService } from '@/models/service';
import type { KitchenService } from '@/data/kitchen-services';
import type { ServiceSlug } from '@/types/content';

function mapService(doc: IService): KitchenService {
  return {
    id: doc.serviceId,
    slug: doc.slug,
    title: doc.title,
    heading: doc.heading,
    description: doc.description,
    fullDescription: doc.fullDescription,
    businessNeed: doc.businessNeed,
    deliverables: [...doc.deliverables],
    relatedServiceIds: [...doc.relatedServiceIds],
    relatedIndustryIds: [...doc.relatedIndustryIds],
    seo: { title: doc.seo.title, description: doc.seo.description },
    displayOrder: doc.displayOrder,
    publicationStatus: doc.publicationStatus,
    visual: doc.visual,
    theme: doc.theme,
    position: { x: doc.position.x, y: doc.position.y },
    mobilePosition: { x: doc.mobilePosition.x, y: doc.mobilePosition.y },
  };
}

export async function listPublishedServices(): Promise<KitchenService[]> {
  await connectToDatabase();
  const docs = await ServiceModel.find({ publicationStatus: 'published' })
    .sort({ displayOrder: 1 })
    .lean<IService[]>()
    .exec();
  return docs.map(mapService);
}

export async function getPublishedServiceBySlug(slug: string): Promise<KitchenService | null> {
  await connectToDatabase();
  const doc = await ServiceModel.findOne({ slug: slug as ServiceSlug, publicationStatus: 'published' })
    .lean<IService | null>()
    .exec();
  return doc ? mapService(doc) : null;
}
