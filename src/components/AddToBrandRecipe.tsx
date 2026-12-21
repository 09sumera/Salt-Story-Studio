'use client';

import Link from 'next/link';
import { useState } from 'react';
import { addServiceId, decodeBrandRecipe, getBrandRecipeSnapshot, writeBrandRecipe } from '@/lib/brand-recipe';
import type { ServiceSlug } from '@/types/content';

export function AddToBrandRecipe({ serviceId, serviceTitle }: { serviceId: ServiceSlug; serviceTitle: string }) {
  const [feedback, setFeedback] = useState('');

  const addIngredient = () => {
    const current = decodeBrandRecipe(getBrandRecipeSnapshot());
    const alreadyAdded = current.includes(serviceId);
    writeBrandRecipe(addServiceId(current, serviceId));
    setFeedback(alreadyAdded ? `${serviceTitle} is already in your recipe.` : `${serviceTitle} added to your recipe.`);
  };

  return (
    <div className="service-recipe-action">
      <button className="button service-recipe-action__button" type="button" onClick={addIngredient}>
        Add to My Brand Recipe <span aria-hidden="true">+</span>
      </button>
      <Link className="service-recipe-action__link" href="/#build-your-brand">View your recipe <span aria-hidden="true">↗</span></Link>
      <p className="service-recipe-action__feedback" aria-live="polite" aria-atomic="true">{feedback}</p>
    </div>
  );
}
