export interface HomeProjectPreview {
  number: string;
  title: string;
  category: string;
  note: string;
  art: 'weave' | 'type' | 'orbit';
  tone: 'buttermilk' | 'blue' | 'burgundy';
  size: 'wide' | 'tall' | 'standard';
}

// Clearly marked conceptual studies; replace with approved projects from MongoDB later.
export const homeProjectPreviews: readonly HomeProjectPreview[] = [
  { number: '01', title: 'A softer kind of structure', category: 'Visual identity study', note: 'Concept exercise', art: 'weave', tone: 'blue', size: 'wide' },
  { number: '02', title: 'Words with a point of view', category: 'Editorial direction', note: 'Concept exercise', art: 'type', tone: 'burgundy', size: 'tall' },
  { number: '03', title: 'A language of movement', category: 'Digital experience study', note: 'Development placeholder', art: 'orbit', tone: 'buttermilk', size: 'standard' },
];
