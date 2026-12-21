export type ServiceSlug = 'branding-strategy' | 'social-media-marketing' | 'content-creation' | 'graphic-design' | 'website-development-ui-ux' | 'performance-marketing';
export type ContentStatus = 'draft' | 'published';
export interface ContentRecord { slug: string; title: string; summary?: string; status: ContentStatus; }
export interface ServiceRecord extends ContentRecord { slug: ServiceSlug; }
