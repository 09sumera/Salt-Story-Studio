import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { aboutPageContent, coreValues, teamDepartments } from '../src/data/about';
import { industries } from '../src/data/industries';
import { serviceRegistry } from '../src/data/kitchen-services';
import { processStages } from '../src/data/process';
import { projectRegistry } from '../src/data/projects';

const seedPath = path.resolve(process.cwd(), 'scripts', 'seed-payload.json');
const seedPayload = JSON.parse(readFileSync(seedPath, 'utf8'));

test('seed payload stays in exact parity with serviceRegistry and all 76 deliverables', () => {
  expect(seedPayload.services).toHaveLength(6);
  const totalDeliverables = seedPayload.services.reduce((sum: number, s: { deliverables: string[] }) => sum + s.deliverables.length, 0);
  expect(totalDeliverables).toBe(76);
  for (const service of serviceRegistry) {
    const seeded = seedPayload.services.find((item: { serviceId: string }) => item.serviceId === service.id);
    expect(seeded).toBeDefined();
    expect(seeded.slug).toBe(service.slug);
    expect(seeded.heading).toBe(service.heading);
    expect(seeded.description).toBe(service.description);
    expect(seeded.deliverables).toEqual(service.deliverables);
  }
});

test('seed payload stays in exact parity with projectRegistry, industries and site settings', () => {
  expect(seedPayload.projects).toHaveLength(projectRegistry.length);
  for (const project of projectRegistry) {
    const seeded = seedPayload.projects.find((item: { projectId: string }) => item.projectId === project.id);
    expect(seeded).toBeDefined();
    expect(seeded.slug).toBe(project.slug);
    expect(seeded.publicationStatus).toBe(project.publicationStatus);
    expect(seeded.categories).toEqual(project.categories);
    expect(seeded.relatedServiceIds).toEqual(project.relatedServiceIds);
  }

  expect(seedPayload.industries).toHaveLength(industries.length);
  expect(seedPayload.siteSettings.about.missionVision.mission).toBe(aboutPageContent.missionVision.mission);
  expect(seedPayload.siteSettings.about.missionVision.vision).toBe(aboutPageContent.missionVision.vision);
  expect(seedPayload.siteSettings.about.founder.note).toEqual(aboutPageContent.founder.note);
  expect(seedPayload.siteSettings.coreValues).toEqual(coreValues);
  expect(seedPayload.siteSettings.teamDepartments).toEqual(teamDepartments);
  expect(seedPayload.siteSettings.processStages).toEqual(processStages);
});
