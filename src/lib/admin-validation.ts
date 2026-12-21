import 'server-only';
import { PORTFOLIO_CATEGORIES } from '@/types/projects';

const VALID_STATUS = new Set(['draft', 'published']);
const VALID_PROJECT_TYPES = new Set(['concept', 'personal', 'commercial']);
const VALID_VISUALS = new Set(['identity', 'social', 'content', 'graphic', 'digital', 'performance']);
const VALID_THEMES = new Set(['buttermilk', 'pastel-blue', 'burgundy']);
const VALID_ART_VARIANTS = new Set(['weave', 'type', 'orbit', 'campaign', 'packaging', 'frame']);
const VALID_COVER_TONES = new Set(['buttermilk', 'blue', 'burgundy']);
const VALID_COVER_SIZES = new Set(['wide', 'tall', 'standard']);
const VALID_CATEGORIES = new Set<string>(PORTFOLIO_CATEGORIES);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function cleanText(value: unknown, maxLen = 5000): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

export function cleanSlug(value: unknown): string | undefined {
  const text = cleanText(value, 120)?.toLowerCase();
  if (!text || !SLUG_RE.test(text)) return undefined;
  return text;
}

export function cleanSafeUrl(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed.slice(0, 500);
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString().slice(0, 500);
    return undefined;
  } catch {
    return undefined;
  }
}

export function cleanStringArray(value: unknown, maxItems = 40, maxLen = 200): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value
    .map((item) => cleanText(item, maxLen))
    .filter((item): item is string => Boolean(item))
    .slice(0, maxItems);
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.keys(value).every((key) => !key.startsWith('$') && !key.includes('.'));
}

export function sanitizeServicePatch(input: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  const title = cleanText(input.title, 140);
  const heading = cleanText(input.heading, 240);
  const description = cleanText(input.description, 1000);
  const fullDescription = cleanText(input.fullDescription, 3000);
  const businessNeed = cleanText(input.businessNeed, 1000);
  const deliverables = cleanStringArray(input.deliverables, 40, 180);
  const relatedServiceIds = cleanStringArray(input.relatedServiceIds, 10, 80);
  const relatedIndustryIds = cleanStringArray(input.relatedIndustryIds, 20, 80);

  if (title !== undefined) patch.title = title;
  if (heading !== undefined) patch.heading = heading;
  if (description !== undefined) patch.description = description;
  if (fullDescription !== undefined) patch.fullDescription = fullDescription;
  if (businessNeed !== undefined) patch.businessNeed = businessNeed;
  if (deliverables !== undefined) patch.deliverables = deliverables;
  if (relatedServiceIds !== undefined) patch.relatedServiceIds = relatedServiceIds;
  if (relatedIndustryIds !== undefined) patch.relatedIndustryIds = relatedIndustryIds;
  if (typeof input.displayOrder === 'number' && Number.isFinite(input.displayOrder)) patch.displayOrder = input.displayOrder;
  if (typeof input.publicationStatus === 'string' && VALID_STATUS.has(input.publicationStatus)) {
    patch.publicationStatus = input.publicationStatus;
  }
  if (typeof input.visual === 'string' && VALID_VISUALS.has(input.visual)) patch.visual = input.visual;
  if (typeof input.theme === 'string' && VALID_THEMES.has(input.theme)) patch.theme = input.theme;
  return patch;
}

export function sanitizeProjectPayload(input: Record<string, unknown>, isCreate: boolean): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (isCreate) {
    const slug = cleanSlug(input.slug);
    if (!slug) return 'A valid lowercase slug is required (letters, numbers, hyphens).';
    out.slug = slug;
    out.projectId = slug;
  }
  const title = cleanText(input.title, 180);
  const number = cleanText(input.number, 10);
  const shortDescription = cleanText(input.shortDescription, 500);
  const fullOverview = cleanText(input.fullOverview, 4000);
  const typeLabel = cleanText(input.typeLabel, 80);
  const industryId = cleanSlug(input.industryId);
  const challenge = cleanText(input.challenge, 2000);
  const strategy = cleanText(input.strategy, 2000);
  const designDirection = cleanText(input.designDirection, 2000);
  const deliverables = cleanStringArray(input.deliverables, 40, 200);
  const relatedServiceIds = cleanStringArray(input.relatedServiceIds, 10, 80);

  if (title !== undefined) out.title = title;
  if (number !== undefined) out.number = number;
  if (shortDescription !== undefined) out.shortDescription = shortDescription;
  if (fullOverview !== undefined) out.fullOverview = fullOverview;
  if (typeLabel !== undefined) out.typeLabel = typeLabel;
  if (input.clientName === null || input.clientName === '') out.clientName = undefined;
  else {
    const clientName = cleanText(input.clientName, 140);
    if (clientName !== undefined) out.clientName = clientName;
  }
  if (industryId !== undefined) out.industryId = industryId;
  if (challenge !== undefined) out.challenge = challenge;
  if (strategy !== undefined) out.strategy = strategy;
  if (designDirection !== undefined) out.designDirection = designDirection;
  if (deliverables !== undefined) out.deliverables = deliverables;
  if (relatedServiceIds !== undefined) out.relatedServiceIds = relatedServiceIds;
  if (Array.isArray(input.categories)) {
    const cats = input.categories.filter((c): c is string => typeof c === 'string' && VALID_CATEGORIES.has(c));
    if (cats.length > 0) out.categories = [...new Set(cats)];
  }
  if (typeof input.projectType === 'string' && VALID_PROJECT_TYPES.has(input.projectType)) {
    out.projectType = input.projectType;
  }
  if (typeof input.featured === 'boolean') out.featured = input.featured;
  if (typeof input.publicationStatus === 'string' && VALID_STATUS.has(input.publicationStatus)) {
    out.publicationStatus = input.publicationStatus;
  }
  if (typeof input.displayOrder === 'number' && Number.isFinite(input.displayOrder)) out.displayOrder = input.displayOrder;

  if (isCreate) {
    if (!out.title || !out.shortDescription || !out.categories) {
      return 'Title, shortDescription, and at least one valid category are required.';
    }
    const artVariant = typeof input.artworkVariant === 'string' && VALID_ART_VARIANTS.has(input.artworkVariant) ? input.artworkVariant : 'frame';
    const artTone = typeof input.artworkTone === 'string' && VALID_COVER_TONES.has(input.artworkTone) ? input.artworkTone : 'blue';
    const artSize = typeof input.artworkSize === 'string' && VALID_COVER_SIZES.has(input.artworkSize) ? input.artworkSize : 'standard';
    out.number = out.number || '00';
    out.fullOverview = out.fullOverview || out.shortDescription;
    out.projectType = out.projectType || 'concept';
    out.typeLabel = out.typeLabel || 'Concept exercise';
    out.industryId = out.industryId || 'startups-small-businesses';
    out.relatedServiceIds = out.relatedServiceIds || ['branding-strategy'];
    out.challenge = out.challenge || 'Brief details pending confirmation.';
    out.strategy = out.strategy || 'Strategy details pending confirmation.';
    out.designDirection = out.designDirection || 'Design direction details pending confirmation.';
    out.deliverables = out.deliverables || [];
    out.publicationStatus = out.publicationStatus || 'draft';
    out.featured = Boolean(out.featured);
    out.displayOrder = typeof out.displayOrder === 'number' ? out.displayOrder : 99;
    out.coverArtwork = {
      variant: artVariant,
      tone: artTone,
      size: artSize,
      alt: `${String(out.title)} study artwork`,
      caption: `${String(out.typeLabel)} — conceptual studio preview.`,
    };
    out.gallery = [];
    out.seo = { title: String(out.title), description: String(out.shortDescription) };
  }

  if (Array.isArray(input.gallery)) {
    out.gallery = input.gallery
      .filter((item): item is Record<string, unknown> => isPlainObject(item))
      .map((item, idx) => {
        const src = cleanSafeUrl(item.src);
        const alt = cleanText(item.alt, 200);
        if (!src || !alt) return null;
        return {
          id: cleanSlug(item.id || `media-${idx + 1}`) || `media-${idx + 1}`,
          kind: 'image' as const,
          src,
          alt,
          caption: cleanText(item.caption, 240) || alt,
          aspect: item.aspect === 'wide' || item.aspect === 'tall' || item.aspect === 'square' || item.aspect === 'portrait' ? item.aspect : 'wide',
          tone: typeof item.tone === 'string' && VALID_COVER_TONES.has(item.tone) ? item.tone : 'buttermilk',
          ...(cleanText(item.cloudinaryPublicId, 200) ? { cloudinaryPublicId: cleanText(item.cloudinaryPublicId, 200) } : {}),
        };
      })
      .filter((item) => item !== null)
      .slice(0, 20);
  }
  return out;
}

export function sanitizeArticlePayload(input: Record<string, unknown>, isCreate: boolean): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (isCreate) {
    const slug = cleanSlug(input.slug);
    if (!slug) return 'A valid lowercase article slug is required.';
    out.slug = slug;
    out.articleId = slug;
  }
  const title = cleanText(input.title, 200);
  const excerpt = cleanText(input.excerpt, 600);
  const body = cleanText(input.body, 40000);
  const category = cleanText(input.category, 80);
  const authorName = cleanText(input.authorName, 120);
  const tags = cleanStringArray(input.tags, 15, 50);

  if (title !== undefined) out.title = title;
  if (excerpt !== undefined) out.excerpt = excerpt;
  if (body !== undefined) out.body = body;
  if (category !== undefined) out.category = category;
  if (authorName !== undefined) out.authorName = authorName;
  if (tags !== undefined) out.tags = tags;
  if (typeof input.publicationStatus === 'string' && VALID_STATUS.has(input.publicationStatus)) {
    out.publicationStatus = input.publicationStatus;
    if (input.publicationStatus === 'published') out.publishedAt = new Date();
  }
  if (isPlainObject(input.coverImage)) {
    const url = cleanSafeUrl(input.coverImage.url);
    const alt = cleanText(input.coverImage.alt, 200);
    if (url && alt) {
      out.coverImage = {
        url,
        alt,
        caption: cleanText(input.coverImage.caption, 240),
        cloudinaryPublicId: cleanText(input.coverImage.cloudinaryPublicId, 200),
      };
    }
  }
  if (isCreate) {
    if (!out.title || !out.excerpt || !out.body) return 'Title, excerpt, and body are required.';
    out.publicationStatus = out.publicationStatus || 'draft';
    out.tags = out.tags || [];
    out.displayOrder = 0;
    out.seo = { title: String(out.title), description: String(out.excerpt) };
  }
  return out;
}

export function sanitizeFaqPayload(input: Record<string, unknown>, isCreate: boolean): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (isCreate) {
    const faqId = cleanSlug(input.faqId || `faq-${Date.now()}`);
    if (!faqId) return 'Valid faqId required.';
    out.faqId = faqId;
  }
  const question = cleanText(input.question, 300);
  const answer = cleanText(input.answer, 4000);
  const category = cleanText(input.category, 80);
  if (question !== undefined) out.question = question;
  if (answer !== undefined) out.answer = answer;
  if (category !== undefined) out.category = category;
  if (typeof input.displayOrder === 'number' && Number.isFinite(input.displayOrder)) out.displayOrder = input.displayOrder;
  if (typeof input.publicationStatus === 'string' && VALID_STATUS.has(input.publicationStatus)) {
    out.publicationStatus = input.publicationStatus;
  }
  if (isCreate && (!out.question || !out.answer)) return 'Question and answer are required.';
  return out;
}

export function sanitizeTeamMemberPayload(input: Record<string, unknown>, isCreate: boolean): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (isCreate) {
    const memberId = cleanSlug(input.memberId || `member-${Date.now()}`);
    if (!memberId) return 'Valid memberId required.';
    out.memberId = memberId;
  }
  const name = cleanText(input.name, 120);
  const role = cleanText(input.role, 120);
  const departmentId = cleanSlug(input.departmentId);
  const bio = cleanText(input.bio, 1500);
  const portraitUrl = cleanSafeUrl(input.portraitUrl);
  const cloudinaryPublicId = cleanText(input.cloudinaryPublicId, 200);
  if (name !== undefined) out.name = name;
  if (role !== undefined) out.role = role;
  if (departmentId !== undefined) out.departmentId = departmentId;
  if (bio !== undefined) out.bio = bio;
  if (portraitUrl !== undefined && portraitUrl !== null) out.portraitUrl = portraitUrl;
  if (cloudinaryPublicId !== undefined) out.cloudinaryPublicId = cloudinaryPublicId;
  if (typeof input.displayOrder === 'number' && Number.isFinite(input.displayOrder)) out.displayOrder = input.displayOrder;
  if (typeof input.publicationStatus === 'string' && VALID_STATUS.has(input.publicationStatus)) {
    out.publicationStatus = input.publicationStatus;
  }
  if (isCreate && (!out.name || !out.role)) return 'Name and role are required.';
  return out;
}

export function sanitizeIndustryPayload(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const name = cleanText(input.name, 140);
  const introduction = cleanText(input.introduction, 1000);
  const considerations = cleanText(input.considerations, 1000);
  const serviceSlugs = cleanStringArray(input.serviceSlugs, 10, 80);
  if (name !== undefined) out.name = name;
  if (introduction !== undefined) out.introduction = introduction;
  if (considerations !== undefined) out.considerations = considerations;
  if (serviceSlugs !== undefined) out.serviceSlugs = serviceSlugs;
  if (typeof input.publicationStatus === 'string' && VALID_STATUS.has(input.publicationStatus)) {
    out.publicationStatus = input.publicationStatus;
  }
  return out;
}

export function sanitizeSiteSettingsPatch(input: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  const name = cleanText(input.name, 120);
  const tagline = cleanText(input.tagline, 200);
  const descriptor = cleanText(input.descriptor, 200);
  const location = cleanText(input.location, 120);
  if (name !== undefined) patch.name = name;
  if (tagline !== undefined) patch.tagline = tagline;
  if (descriptor !== undefined) patch.descriptor = descriptor;
  if (location !== undefined) patch.location = location;
  if (Array.isArray(input.socials)) {
    patch.socials = input.socials
      .filter((s): s is Record<string, unknown> => isPlainObject(s))
      .map((s) => ({
        label: cleanText(s.label, 60) ?? '',
        href: cleanSafeUrl(s.href) ?? null,
      }))
      .filter((s) => s.label.length > 0)
      .slice(0, 10);
  }
  return patch;
}
