import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { SiteSettingsModel, type ISiteSettings } from '@/models/site-settings';

export type SiteSettingsDTO = Omit<ISiteSettings, 'key'>;

export async function getSiteSettings(): Promise<SiteSettingsDTO | null> {
  await connectToDatabase();
  const doc = await SiteSettingsModel.findOne({ key: 'primary' })
    .lean<ISiteSettings | null>()
    .exec();
  if (!doc) return null;
  return {
    name: doc.name,
    tagline: doc.tagline,
    descriptor: doc.descriptor,
    location: doc.location,
    navigation: doc.navigation.map((item) => ({ label: item.label, href: item.href })),
    footerNavigation: doc.footerNavigation.map((item) => ({ label: item.label, href: item.href })),
    socials: doc.socials.map((item) => ({ label: item.label, href: item.href ?? null })),
    about: {
      hero: { title: doc.about.hero.title, introduction: doc.about.hero.introduction },
      story: { thesis: doc.about.story.thesis, paragraphs: [...doc.about.story.paragraphs] },
      whySalt: { title: doc.about.whySalt.title, body: doc.about.whySalt.body },
      missionVision: {
        approvalStatus: doc.about.missionVision.approvalStatus,
        mission: doc.about.missionVision.mission,
        vision: doc.about.missionVision.vision,
      },
      philosophy: { title: doc.about.philosophy.title, body: doc.about.philosophy.body },
      founder: {
        name: doc.about.founder.name,
        role: doc.about.founder.role,
        note: [...doc.about.founder.note],
        portraitStatus: doc.about.founder.portraitStatus,
      },
    },
    coreValues: doc.coreValues.map((value) => ({ id: value.id, name: value.name, note: value.note })),
    teamDepartments: doc.teamDepartments.map((department) => ({
      id: department.id,
      name: department.name,
      index: department.index,
    })),
    processStages: doc.processStages.map((stage) => ({
      id: stage.id,
      number: stage.number,
      name: stage.name,
      description: stage.description,
      prompt: stage.prompt,
    })),
    seoDefaults: {
      title: doc.seoDefaults.title,
      description: doc.seoDefaults.description,
    },
  };
}
