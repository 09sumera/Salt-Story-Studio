'use client';

import Link from 'next/link';
import { useMemo, useSyncExternalStore } from 'react';
import { createBrandRecipe, decodeBrandRecipe, getBrandRecipeSnapshot, getServerBrandRecipeSnapshot, subscribeToBrandRecipe } from '@/lib/brand-recipe';

export function SavedRecipeNotice() {
  const raw = useSyncExternalStore(subscribeToBrandRecipe, getBrandRecipeSnapshot, getServerBrandRecipeSnapshot);
  const recipe = useMemo(() => createBrandRecipe(decodeBrandRecipe(raw)), [raw]);

  if (recipe.count === 0) {
    return (
      <div className="contact-recipe">
        <p className="eyebrow">Build Your Brand</p>
        <p>Not sure which disciplines to combine? Explore the interactive ingredient builder on the homepage.</p>
        <Link className="text-link" href="/#build-your-brand">Build your brand recipe <span aria-hidden="true">↗</span></Link>
      </div>
    );
  }

  return (
    <div className="contact-recipe contact-recipe--filled">
      <p className="eyebrow">Saved brand recipe · {recipe.count}/6 ingredients</p>
      <p>{recipe.introduction}</p>
      <ul className="contact-recipe__list">
        {recipe.services.map((service) => <li key={service.slug}>{service.title}</li>)}
      </ul>
      <Link className="text-link" href="/#build-your-brand">Refine your recipe <span aria-hidden="true">↗</span></Link>
    </div>
  );
}
