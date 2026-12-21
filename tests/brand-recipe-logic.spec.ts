import { expect, test } from '@playwright/test';
import { kitchenServices } from '@/data/kitchen-services';
import {
  BRAND_RECIPE_STORAGE_KEY,
  createBrandRecipe,
  decodeBrandRecipe,
  encodeBrandRecipe,
  formatBrandRecipeText,
  sanitizeServiceIds,
  toggleServiceId,
} from '@/lib/brand-recipe';

test('the registry supports every unique service ingredient', () => {
  expect(kitchenServices).toHaveLength(6);
  expect(new Set(kitchenServices.map(({ slug }) => slug)).size).toBe(6);
  expect(sanitizeServiceIds(kitchenServices.map(({ slug }) => slug))).toHaveLength(6);
});

test('ingredient toggles add, remove and deduplicate selections', () => {
  const first = kitchenServices[0].slug;
  const second = kitchenServices[1].slug;
  expect(toggleServiceId([], first)).toEqual([first]);
  expect(toggleServiceId([first], second)).toEqual([first, second]);
  expect(toggleServiceId([first, second], first)).toEqual([second]);
  expect(sanitizeServiceIds([first, first, 'unknown-service'])).toEqual([first]);
});

test('recipe generation handles the empty, partial and complete compositions', () => {
  expect(createBrandRecipe([])).toMatchObject({ count: 0, services: [], introduction: expect.stringContaining('Choose') });
  const partial = createBrandRecipe([kitchenServices[0].slug, kitchenServices[2].slug]);
  expect(partial.count).toBe(2);
  expect(partial.introduction).toContain('and');
  expect(partial.services[0].description).toBe(kitchenServices[0].description);
  const complete = createBrandRecipe(kitchenServices.map(({ slug }) => slug));
  expect(complete.count).toBe(6);
  expect(complete.services).toHaveLength(6);
  expect(formatBrandRecipeText(complete)).toContain('6/6 ingredients');
});

test('all 64 possible combinations produce unique registry-backed recipes', () => {
  for (let mask = 0; mask < 2 ** kitchenServices.length; mask += 1) {
    const ids = kitchenServices.filter((_, index) => mask & (1 << index)).map(({ slug }) => slug);
    const recipe = createBrandRecipe(ids);
    expect(recipe.count).toBe(ids.length);
    expect(new Set(recipe.serviceIds).size).toBe(ids.length);
    expect(recipe.services.map(({ slug }) => slug)).toEqual(ids);
  }
});

test('versioned persistence restores valid unique IDs and tolerates invalid data', () => {
  const first = kitchenServices[0].slug;
  const second = kitchenServices[1].slug;
  const raw = encodeBrandRecipe([second, first, first]);
  expect(BRAND_RECIPE_STORAGE_KEY).toContain(':v1');
  expect(decodeBrandRecipe(raw)).toEqual([first, second]);
  expect(decodeBrandRecipe('{broken')).toEqual([]);
  expect(decodeBrandRecipe('null')).toEqual([]);
  expect(decodeBrandRecipe(JSON.stringify({ version: 9, serviceIds: [first] }))).toEqual([]);
  expect(decodeBrandRecipe(JSON.stringify({ version: 1, serviceIds: [first, 'unknown-service'] }))).toEqual([first]);
});
