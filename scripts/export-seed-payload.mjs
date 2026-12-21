import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, '.seed-tmp');
mkdirSync(outDir, { recursive: true });

function compileFile(relPath, outRel) {
  const src = readFileSync(path.join(root, relPath), 'utf8').replaceAll("'@/data/industries'", "'./industries.cjs'");
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const target = path.join(outDir, outRel);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, transpiled.outputText, 'utf8');
}

compileFile('src/config/site.ts', 'site.cjs');
compileFile('src/data/about.ts', 'about.cjs');
compileFile('src/data/process.ts', 'process.cjs');
compileFile('src/data/industries.ts', 'industries.cjs');
compileFile('src/data/kitchen-services.ts', 'kitchen-services.cjs');
compileFile('src/data/projects.ts', 'projects.cjs');

const req = createRequire(import.meta.url);
const { siteConfig } = req(path.join(outDir, 'site.cjs'));
const { aboutPageContent, coreValues, teamDepartments } = req(path.join(outDir, 'about.cjs'));
const { processStages } = req(path.join(outDir, 'process.cjs'));
const { industries } = req(path.join(outDir, 'industries.cjs'));
const { serviceRegistry } = req(path.join(outDir, 'kitchen-services.cjs'));
const { projectRegistry } = req(path.join(outDir, 'projects.cjs'));

const payload = {
  industries: industries.map((industry, displayOrder) => ({
    industryId: industry.id,
    name: industry.name,
    introduction: industry.introduction,
    considerations: industry.considerations,
    serviceSlugs: [...industry.serviceSlugs],
    displayOrder,
    publicationStatus: 'published',
  })),
  services: serviceRegistry.map((service) => ({
    serviceId: service.id,
    slug: service.slug,
    title: service.title,
    heading: service.heading,
    description: service.description,
    fullDescription: service.fullDescription,
    businessNeed: service.businessNeed,
    deliverables: [...service.deliverables],
    relatedServiceIds: [...service.relatedServiceIds],
    relatedIndustryIds: [...service.relatedIndustryIds],
    seo: { ...service.seo },
    displayOrder: service.displayOrder,
    publicationStatus: service.publicationStatus,
    visual: service.visual,
    theme: service.theme,
    position: { ...service.position },
    mobilePosition: { ...service.mobilePosition },
  })),
  projects: projectRegistry.map((project) => {
    const { id, ...rest } = project;
    return { projectId: id, ...rest };
  }),
  siteSettings: {
    key: 'primary',
    name: siteConfig.name,
    tagline: siteConfig.tagline,
    descriptor: siteConfig.descriptor,
    location: 'Bengaluru, India',
    navigation: siteConfig.navigation.map((item) => ({ ...item })),
    footerNavigation: siteConfig.footerNavigation.map((item) => ({ ...item })),
    socials: siteConfig.socials.map((item) => ({ ...item })),
    about: aboutPageContent,
    coreValues: coreValues.map((v) => ({ ...v })),
    teamDepartments: teamDepartments.map((d) => ({ ...d })),
    processStages: processStages.map((s) => ({ ...s })),
    seoDefaults: {
      title: 'Salt Story Studio — A little salt. A better story.',
      description: 'We blend strategy, creativity, design and storytelling to build brands worth remembering.',
    },
  },
  media: [
    {
      mediaId: 'site-icon-svg',
      url: '/icon.svg',
      resourceType: 'svg',
      format: 'svg',
      alt: 'Salt Story Studio icon mark',
      caption: 'Local application favicon mark.',
      folder: 'brand',
      tags: ['brand', 'icon', 'local'],
      source: 'local',
      publicationStatus: 'published',
    },
  ],
};

const outPath = path.join(root, 'scripts', 'seed-payload.json');
writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  exported: outPath,
  industries: payload.industries.length,
  services: payload.services.length,
  deliverables: payload.services.reduce((sum, s) => sum + s.deliverables.length, 0),
  projects: payload.projects.length,
  publishedProjects: payload.projects.filter((p) => p.publicationStatus === 'published').length,
  draftProjects: payload.projects.filter((p) => p.publicationStatus === 'draft').length,
  media: payload.media.length,
}, null, 2));
