import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { FaqModel, type IFaq } from '@/models/faq';

export interface FaqDTO {
  id: string;
  question: string;
  answer: string;
  category?: string;
  displayOrder: number;
}

export async function listPublishedFaqs(): Promise<FaqDTO[]> {
  await connectToDatabase();
  const docs = await FaqModel.find({ publicationStatus: 'published' })
    .sort({ displayOrder: 1 })
    .lean<IFaq[]>()
    .exec();
  return docs.map((doc) => ({
    id: doc.faqId,
    question: doc.question,
    answer: doc.answer,
    ...(doc.category ? { category: doc.category } : {}),
    displayOrder: doc.displayOrder,
  }));
}
