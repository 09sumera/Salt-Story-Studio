import type { IndustryRecord } from '@/types/pages';

// These are audience contexts for future content, not claims about past client work.
export const industries: readonly IndustryRecord[] = [
  {
    id: 'cafes-coffee', name: 'Cafés & Coffee Brands',
    introduction: 'Build a recognisable character around the places, products and rituals people return to.',
    considerations: 'A distinct identity, menu and product storytelling, and a consistent rhythm across in-store and digital touchpoints.',
    serviceSlugs: ['branding-strategy', 'content-creation', 'graphic-design', 'social-media-marketing', 'website-development-ui-ux'],
  },
  {
    id: 'restaurants-hospitality', name: 'Restaurants & Hospitality',
    introduction: 'Bring the atmosphere and point of view of a hospitality brand into its everyday communications.',
    considerations: 'Clear positioning, timely campaign creative, useful digital information and a coherent visual language.',
    serviceSlugs: ['branding-strategy', 'social-media-marketing', 'content-creation', 'graphic-design', 'website-development-ui-ux'],
  },
  {
    id: 'gyms-fitness', name: 'Gyms & Fitness',
    introduction: 'Give a fitness brand an encouraging voice and a visual system that feels built for its community.',
    considerations: 'A credible identity, approachable content, clear membership journeys and purposeful campaign planning.',
    serviceSlugs: ['branding-strategy', 'content-creation', 'social-media-marketing', 'website-development-ui-ux', 'performance-marketing'],
  },
  {
    id: 'lifestyle-fashion', name: 'Lifestyle & Fashion',
    introduction: 'Shape distinctive stories and visual worlds for brands with a strong sense of style.',
    considerations: 'A cohesive point of view, considered product storytelling, campaign art direction and useful digital experiences.',
    serviceSlugs: ['branding-strategy', 'content-creation', 'graphic-design', 'social-media-marketing', 'website-development-ui-ux'],
  },
  {
    id: 'startups-small-businesses', name: 'Startups & Small Businesses',
    introduction: 'Build the essentials that help a growing business explain what it does and why it matters.',
    considerations: 'Positioning, a flexible identity, clear messaging and a digital home that can grow with the business.',
    serviceSlugs: ['branding-strategy', 'graphic-design', 'website-development-ui-ux', 'content-creation', 'performance-marketing'],
  },
  {
    id: 'fmcg-d2c', name: 'FMCG & D2C Brands',
    introduction: 'Connect product, packaging and digital storytelling through a recognisable brand idea.',
    considerations: 'Distinctive shelf and screen presence, consistent product narratives and planned campaign creative.',
    serviceSlugs: ['branding-strategy', 'graphic-design', 'content-creation', 'social-media-marketing', 'performance-marketing'],
  },
  {
    id: 'retail-local-businesses', name: 'Retail & Local Businesses',
    introduction: 'Help a local business express what makes it worth finding, visiting and remembering.',
    considerations: 'A clear identity, useful local discovery content and connected in-person and online touchpoints.',
    serviceSlugs: ['branding-strategy', 'graphic-design', 'social-media-marketing', 'content-creation', 'website-development-ui-ux'],
  },
];
