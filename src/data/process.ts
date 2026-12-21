import type { ProcessStage } from '@/types/pages';

export const processStages: readonly ProcessStage[] = [
  { id: 'discover', number: '01', name: 'Discover', description: 'Understand the business, audience, objectives and challenges.', prompt: 'Start by listening.' },
  { id: 'strategise', number: '02', name: 'Strategise', description: 'Define positioning, direction and the creative approach.', prompt: 'Find the point of view.' },
  { id: 'create', number: '03', name: 'Create', description: 'Translate strategy into original creative work.', prompt: 'Give the idea a form.' },
  { id: 'refine', number: '04', name: 'Refine', description: 'Collaborate, review and improve the work.', prompt: 'Make the details matter.' },
  { id: 'launch', number: '05', name: 'Launch', description: 'Bring the approved work into the real world.', prompt: 'Put the story in motion.' },
  { id: 'grow', number: '06', name: 'Grow', description: 'Evaluate, learn and continuously improve.', prompt: 'Keep learning as you go.' },
];
