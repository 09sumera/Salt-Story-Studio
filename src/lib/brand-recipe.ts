import { kitchenServices } from '@/data/kitchen-services';
import type { ServiceSlug } from '@/types/content';

export const BRAND_RECIPE_STORAGE_KEY = 'salt-story:brand-recipe:v1';
export const BRAND_RECIPE_STORAGE_VERSION = 1;
const EMPTY_RECIPE = JSON.stringify({ version: BRAND_RECIPE_STORAGE_VERSION, serviceIds: [] });
let memorySnapshot = EMPTY_RECIPE;
const subscribers = new Set<() => void>();

const serviceIds = kitchenServices.map((service) => service.slug);
const validServiceIds = new Set<string>(serviceIds);

export interface BrandRecipe {
  serviceIds: ServiceSlug[];
  services: typeof kitchenServices;
  count: number;
  introduction: string;
}

export function sanitizeServiceIds(value: unknown): ServiceSlug[] {
  if (!Array.isArray(value)) return [];
  const requested = new Set(value.filter((item): item is ServiceSlug => typeof item === 'string' && validServiceIds.has(item)));
  return serviceIds.filter((serviceId) => requested.has(serviceId));
}

export function toggleServiceId(current: readonly ServiceSlug[], serviceId: ServiceSlug): ServiceSlug[] {
  const selected = new Set(sanitizeServiceIds(current));
  if (selected.has(serviceId)) selected.delete(serviceId);
  else selected.add(serviceId);
  return serviceIds.filter((id) => selected.has(id));
}

/** Adds a valid service ID without removing existing recipe ingredients or duplicating it. */
export function addServiceId(current: readonly ServiceSlug[], serviceId: string): ServiceSlug[] {
  const selected = new Set(sanitizeServiceIds(current));
  if (validServiceIds.has(serviceId)) selected.add(serviceId as ServiceSlug);
  return serviceIds.filter((id) => selected.has(id));
}

export function createBrandRecipe(value: unknown): BrandRecipe {
  const serviceIds = sanitizeServiceIds(value);
  const services = kitchenServices.filter((service) => serviceIds.includes(service.slug));
  const count = services.length;

  let introduction = 'Start with what your brand needs most. Choose a creative ingredient to begin shaping your recipe.';
  if (count === 1) introduction = `${services[0].title} gives your brand recipe a clear place to begin.`;
  else if (count > 1 && count < kitchenServices.length) {
    introduction = `Your mix brings ${joinServiceNames(services.map((service) => service.title))} together as a creative starting point.`;
  } else if (count === kitchenServices.length) {
    introduction = 'Your complete creative mix brings every part of the brand experience into one considered recipe.';
  }

  return { serviceIds, services, count, introduction };
}

export function joinServiceNames(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function encodeBrandRecipe(serviceIds: readonly ServiceSlug[]): string {
  return JSON.stringify({ version: BRAND_RECIPE_STORAGE_VERSION, serviceIds: sanitizeServiceIds(serviceIds) });
}

export function decodeBrandRecipe(raw: string | null): ServiceSlug[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return [];
    const record = parsed as { version?: unknown; serviceIds?: unknown };
    if (record.version !== BRAND_RECIPE_STORAGE_VERSION) return [];
    return sanitizeServiceIds(record.serviceIds);
  } catch {
    return [];
  }
}

export function subscribeToBrandRecipe(onStoreChange: () => void): () => void {
  subscribers.add(onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    subscribers.delete(onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

export function getBrandRecipeSnapshot(): string {
  try {
    return window.localStorage.getItem(BRAND_RECIPE_STORAGE_KEY) ?? EMPTY_RECIPE;
  } catch {
    return memorySnapshot;
  }
}

export function getServerBrandRecipeSnapshot(): string {
  return EMPTY_RECIPE;
}

export function writeBrandRecipe(serviceIds: readonly ServiceSlug[]): void {
  const snapshot = encodeBrandRecipe(serviceIds);
  memorySnapshot = snapshot;
  try {
    window.localStorage.setItem(BRAND_RECIPE_STORAGE_KEY, snapshot);
  } catch {
    // The in-memory snapshot keeps this visit usable when storage is unavailable.
  }
  subscribers.forEach((subscriber) => subscriber());
}

export function formatBrandRecipeText(recipe: BrandRecipe): string {
  const lines = [`My Salt Story brand recipe (${recipe.count}/6 ingredients)`, recipe.introduction];
  if (recipe.services.length) {
    lines.push('', ...recipe.services.map((service) => `${service.title}: ${service.description}`));
  }
  return lines.join('\n');
}
