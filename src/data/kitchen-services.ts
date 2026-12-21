import type { ServiceSlug } from '@/types/content';

import { industries } from '@/data/industries';

export type KitchenTheme = 'buttermilk' | 'pastel-blue' | 'burgundy';
export type KitchenVisual = 'identity' | 'social' | 'content' | 'graphic' | 'digital' | 'performance';

export interface KitchenService {
  id: ServiceSlug;
  slug: ServiceSlug;
  title: string;
  heading: string;
  description: string;
  fullDescription: string;
  businessNeed: string;
  deliverables: readonly string[];
  relatedServiceIds: readonly ServiceSlug[];
  relatedIndustryIds: readonly string[];
  seo: { title: string; description: string };
  displayOrder: number;
  publicationStatus: 'draft' | 'published';
  visual: KitchenVisual;
  theme: KitchenTheme;
  position: { x: number; y: number };
  mobilePosition: { x: number; y: number };
}

// Stable IDs intentionally equal the route slugs used by recipe persistence and existing links.
const serviceDrafts = [
  {
    id: 'branding-strategy',
    slug: 'branding-strategy',
    title: 'Branding & Strategy',
    heading: "We don't just design logos. We build identities.",
    description: 'We help businesses discover who they are, what they stand for and how they should communicate with the world.',
    fullDescription: 'We help businesses discover who they are, what they stand for and how they should communicate with the world — bringing positioning, identity and language into one considered foundation.',
    businessNeed: 'A clearer position and a recognisable visual and verbal identity to guide brand communication.',
    deliverables: [
      'Brand research and discovery',
      'Market and competitor analysis',
      'Brand positioning',
      'Brand naming',
      'Logo design',
      'Visual identity design',
      'Brand guidelines',
      'Brand storytelling',
      'Tone of voice development',
      'Packaging design',
      'Rebranding',
      'Brand communication strategy',
    ],
    relatedServiceIds: ['graphic-design', 'content-creation', 'website-development-ui-ux'],
    visual: 'identity', theme: 'burgundy',
    position: { x: 0.14, y: 0.27 }, mobilePosition: { x: 0.25, y: 0.38 },
  },
  {
    id: 'social-media-marketing',
    slug: 'social-media-marketing',
    title: 'Social Media Marketing',
    heading: 'Make people stop scrolling.',
    description: 'We create purposeful social media experiences that help brands build visibility, communicate consistently and connect with their audiences.',
    fullDescription: 'We create purposeful social media experiences that help brands build visibility, communicate consistently and connect with their audiences across every priority channel.',
    businessNeed: 'A consistent channel direction and a considered rhythm for publishing brand-shaped social creative.',
    deliverables: [
      'Social media strategy',
      'Instagram management',
      'Facebook management',
      'LinkedIn management',
      'Content planning',
      'Monthly content calendars',
      'Content ideation',
      'Caption writing',
      'Reel strategy',
      'Community management',
      'Campaign planning',
      'Trend research',
      'Monthly analytics and reporting',
    ],
    relatedServiceIds: ['content-creation', 'graphic-design', 'performance-marketing'],
    visual: 'social', theme: 'pastel-blue',
    position: { x: 0.78, y: 0.18 }, mobilePosition: { x: 0.75, y: 0.38 },
  },
  {
    id: 'content-creation',
    slug: 'content-creation',
    title: 'Content Creation',
    heading: 'Stories are better when they are experienced.',
    description: 'We produce visual content that captures attention, communicates emotion and brings brands to life.',
    fullDescription: 'We produce visual content that captures attention, communicates emotion and brings brands to life across photography, film, short-form storytelling and post-production.',
    businessNeed: 'Story-led words and visuals, with a clear creative direction for content production.',
    deliverables: [
      'Product photography',
      'Food and beverage photography',
      'Lifestyle photography',
      'Commercial photography',
      'Brand photography',
      'Event photography',
      'Videography',
      'Brand films',
      'Promotional videos',
      'Instagram Reels',
      'Short-form content',
      'Creative direction',
      'Storyboarding',
      'Video editing',
      'Post-production',
    ],
    relatedServiceIds: ['branding-strategy', 'social-media-marketing', 'graphic-design'],
    visual: 'content', theme: 'buttermilk',
    position: { x: 0.88, y: 0.55 }, mobilePosition: { x: 0.75, y: 0.60 },
  },
  {
    id: 'graphic-design',
    slug: 'graphic-design',
    title: 'Graphic Design',
    heading: 'Design that does more than look good.',
    description: 'We develop distinctive visual communication that helps businesses stand out while maintaining consistency across every touchpoint.',
    fullDescription: 'We develop distinctive visual communication that helps businesses stand out while maintaining consistency across every digital, print, packaging and campaign touchpoint.',
    businessNeed: 'A purposeful visual language carried through campaign, digital and print materials.',
    deliverables: [
      'Social media creatives',
      'Advertising creatives',
      'Posters and banners',
      'Brochures and catalogues',
      'Menu design',
      'Print advertisements',
      'Outdoor advertising',
      'Presentation design',
      'Marketing collateral',
      'Campaign design',
      'Packaging graphics',
      'Merchandise design',
    ],
    relatedServiceIds: ['branding-strategy', 'content-creation', 'website-development-ui-ux'],
    visual: 'graphic', theme: 'burgundy',
    position: { x: 0.14, y: 0.76 }, mobilePosition: { x: 0.25, y: 0.60 },
  },
  {
    id: 'website-development-ui-ux',
    slug: 'website-development-ui-ux',
    title: 'Website Development & UI/UX',
    heading: 'Digital experiences with personality.',
    description: 'We design intuitive, visually engaging and business-focused digital experiences.',
    fullDescription: 'We design intuitive, visually engaging and business-focused digital experiences — from UX research and wireframing through responsive development and ongoing care.',
    businessNeed: 'A useful, responsive digital home that expresses the brand across screen sizes.',
    deliverables: [
      'Website strategy',
      'Website design',
      'Website development',
      'Landing page design',
      'E-commerce websites',
      'Mobile application UI design',
      'UX research',
      'Wireframing',
      'Interactive prototyping',
      'Responsive design',
      'Website redesign',
      'Website maintenance',
    ],
    relatedServiceIds: ['branding-strategy', 'graphic-design', 'performance-marketing'],
    visual: 'digital', theme: 'pastel-blue',
    position: { x: 0.78, y: 0.82 }, mobilePosition: { x: 0.75, y: 0.82 },
  },
  {
    id: 'performance-marketing',
    slug: 'performance-marketing',
    title: 'Performance Marketing',
    heading: 'Creativity backed by numbers.',
    description: 'We combine strategic communication, targeted advertising and data-driven decision-making to help businesses reach the right audience.',
    fullDescription: 'We combine strategic communication, targeted advertising and data-driven decision-making to help businesses reach the right audience and continuously refine performance.',
    businessNeed: 'Deliberate audience and media planning supported by creative testing and campaign optimisation.',
    deliverables: [
      'Meta Ads',
      'Google Ads',
      'Lead generation',
      'Audience research',
      'Advertising strategy',
      'Ad creative development',
      'Retargeting campaigns',
      'Campaign optimisation',
      'Search engine optimisation',
      'Local SEO',
      'Google Business Profile optimisation',
      'Analytics and reporting',
    ],
    relatedServiceIds: ['branding-strategy', 'social-media-marketing', 'website-development-ui-ux'],
    visual: 'performance', theme: 'burgundy',
    position: { x: 0.48, y: 0.89 }, mobilePosition: { x: 0.25, y: 0.82 },
  },
] as const satisfies readonly Omit<KitchenService, 'relatedIndustryIds' | 'seo' | 'displayOrder' | 'publicationStatus'>[];

export const serviceRegistry: readonly KitchenService[] = serviceDrafts.map((service, displayOrder) => ({
  ...service,
  relatedIndustryIds: industries.filter((industry) => industry.serviceSlugs.includes(service.slug)).map((industry) => industry.id),
  seo: { title: service.title, description: service.description },
  displayOrder,
  publicationStatus: 'published',
}));

// Backwards-compatible name retained for existing service consumers.
export const kitchenServices = serviceRegistry;

export const briefDeliverableCounts: Readonly<Record<ServiceSlug, number>> = {
  'branding-strategy': 12,
  'social-media-marketing': 13,
  'content-creation': 15,
  'graphic-design': 12,
  'website-development-ui-ux': 12,
  'performance-marketing': 12,
};

export const serviceDeliverableSourceAudit = {
  sourceDocument: 'docs/PROJECT_BRIEF.md',
  sourceListsLocated: true,
  expectedTotal: Object.values(briefDeliverableCounts).reduce((total, count) => total + count, 0),
  currentlyListedTotal: serviceRegistry.reduce((total, service) => total + service.deliverables.length, 0),
  missingFromCurrentFiles: Math.max(
    0,
    Object.values(briefDeliverableCounts).reduce((total, count) => total + count, 0)
      - serviceRegistry.reduce((total, service) => total + service.deliverables.length, 0),
  ),
} as const;

