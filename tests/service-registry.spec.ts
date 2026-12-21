import { expect, test } from '@playwright/test';
import { industries } from '../src/data/industries';
import { briefDeliverableCounts, serviceDeliverableSourceAudit, serviceRegistry } from '../src/data/kitchen-services';
import { addServiceId } from '../src/lib/brand-recipe';

const expectedSlugs = ['branding-strategy', 'social-media-marketing', 'content-creation', 'graphic-design', 'website-development-ui-ux', 'performance-marketing'];
const expectedDeliverables: Record<string, readonly string[]> = {
  'branding-strategy': [
    'Brand research and discovery', 'Market and competitor analysis', 'Brand positioning', 'Brand naming',
    'Logo design', 'Visual identity design', 'Brand guidelines', 'Brand storytelling',
    'Tone of voice development', 'Packaging design', 'Rebranding', 'Brand communication strategy',
  ],
  'social-media-marketing': [
    'Social media strategy', 'Instagram management', 'Facebook management', 'LinkedIn management',
    'Content planning', 'Monthly content calendars', 'Content ideation', 'Caption writing',
    'Reel strategy', 'Community management', 'Campaign planning', 'Trend research',
    'Monthly analytics and reporting',
  ],
  'content-creation': [
    'Product photography', 'Food and beverage photography', 'Lifestyle photography', 'Commercial photography',
    'Brand photography', 'Event photography', 'Videography', 'Brand films',
    'Promotional videos', 'Instagram Reels', 'Short-form content', 'Creative direction',
    'Storyboarding', 'Video editing', 'Post-production',
  ],
  'graphic-design': [
    'Social media creatives', 'Advertising creatives', 'Posters and banners', 'Brochures and catalogues',
    'Menu design', 'Print advertisements', 'Outdoor advertising', 'Presentation design',
    'Marketing collateral', 'Campaign design', 'Packaging graphics', 'Merchandise design',
  ],
  'website-development-ui-ux': [
    'Website strategy', 'Website design', 'Website development', 'Landing page design',
    'E-commerce websites', 'Mobile application UI design', 'UX research', 'Wireframing',
    'Interactive prototyping', 'Responsive design', 'Website redesign', 'Website maintenance',
  ],
  'performance-marketing': [
    'Meta Ads', 'Google Ads', 'Lead generation', 'Audience research',
    'Advertising strategy', 'Ad creative development', 'Retargeting campaigns', 'Campaign optimisation',
    'Search engine optimisation', 'Local SEO', 'Google Business Profile optimisation', 'Analytics and reporting',
  ],
};

test('service registry keeps the six stable IDs and slugs unique', () => {
  expect(serviceRegistry.map((service) => service.slug)).toEqual(expectedSlugs);
  expect(new Set(serviceRegistry.map((service) => service.id)).size).toBe(6);
  expect(new Set(serviceRegistry.map((service) => service.slug)).size).toBe(6);
  expect(serviceRegistry.every((service) => service.id === service.slug)).toBe(true);
});

test('all 76 client brief deliverables are present with exact service counts', () => {
  expect(Object.values(briefDeliverableCounts).reduce((a, b) => a + b, 0)).toBe(76);
  expect(serviceDeliverableSourceAudit).toMatchObject({
    sourceListsLocated: true,
    expectedTotal: 76,
    currentlyListedTotal: 76,
    missingFromCurrentFiles: 0,
  });
  for (const service of serviceRegistry) {
    expect(service.heading.length).toBeGreaterThan(0);
    expect(service.deliverables.length).toBe(briefDeliverableCounts[service.slug]);
    expect(service.deliverables).toEqual(expectedDeliverables[service.slug]);
    expect(new Set(service.deliverables).size).toBe(service.deliverables.length);
  }
});

test('related service and industry references resolve to the registry', () => {
  const ids = new Set(serviceRegistry.map(({ id }) => id));
  const industryIds = new Set(industries.map(({ id }) => id));
  for (const service of serviceRegistry) {
    expect(service.relatedServiceIds.length).toBeGreaterThan(0);
    expect(service.relatedServiceIds).not.toContain(service.id);
    expect(service.relatedServiceIds.every((id) => ids.has(id))).toBe(true);
    expect(service.relatedIndustryIds.length).toBeGreaterThan(0);
    expect(service.relatedIndustryIds.every((id) => industryIds.has(id))).toBe(true);
    expect(service.relatedIndustryIds.every((id) => industries.find((industry) => industry.id === id)?.serviceSlugs.includes(service.slug))).toBe(true);
  }
});

test('adding a service to a recipe preserves prior selections and prevents duplicates', () => {
  const initial = ['content-creation', 'branding-strategy'] as const;
  expect(addServiceId(initial, 'graphic-design')).toEqual(['branding-strategy', 'content-creation', 'graphic-design']);
  expect(addServiceId([...initial, 'graphic-design'], 'graphic-design')).toEqual(['branding-strategy', 'content-creation', 'graphic-design']);
  expect(addServiceId(initial, 'unknown-service')).toEqual(['branding-strategy', 'content-creation']);
});
