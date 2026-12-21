import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { MediaModel, type IMedia } from '@/models/media';

export interface MediaDTO {
  id: string;
  publicId?: string;
  url: string;
  secureUrl?: string;
  resourceType: IMedia['resourceType'];
  format?: string;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  folder?: string;
  tags: string[];
  source: IMedia['source'];
}

export async function listPublishedMedia(): Promise<MediaDTO[]> {
  await connectToDatabase();
  const docs = await MediaModel.find({ publicationStatus: 'published' })
    .lean<IMedia[]>()
    .exec();
  return docs.map((doc) => ({
    id: doc.mediaId,
    ...(doc.publicId ? { publicId: doc.publicId } : {}),
    url: doc.url,
    ...(doc.secureUrl ? { secureUrl: doc.secureUrl } : {}),
    resourceType: doc.resourceType,
    ...(doc.format ? { format: doc.format } : {}),
    ...(typeof doc.width === 'number' ? { width: doc.width } : {}),
    ...(typeof doc.height === 'number' ? { height: doc.height } : {}),
    alt: doc.alt,
    ...(doc.caption ? { caption: doc.caption } : {}),
    ...(doc.folder ? { folder: doc.folder } : {}),
    tags: [...(doc.tags ?? [])],
    source: doc.source,
  }));
}
