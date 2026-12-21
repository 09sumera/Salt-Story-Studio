import { Hero } from '@/components/Hero';
import { HomeMotion } from '@/components/HomeMotion';
import { AgencyIntroduction } from '@/components/AgencyIntroduction';
import { CreativeKitchenSlot } from '@/components/CreativeKitchenSlot';
import { ServicesShowcase } from '@/components/ServicesShowcase';
import { ProjectPreview } from '@/components/ProjectPreview';
import { Differentiators } from '@/components/Differentiators';
import { BrandRecipeSlot } from '@/components/BrandRecipeSlot';
import { ClosingCta } from '@/components/ClosingCta';
import { loadFeaturedProjects } from '@/lib/content';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const featuredProjects = await loadFeaturedProjects();
  return (
    <main id="main">
      <HomeMotion>
        <Hero />
        <AgencyIntroduction />
        <CreativeKitchenSlot />
        <ServicesShowcase />
        <section className="projects-section noir-section section-pad" aria-labelledby="projects-title">
          <div className="container">
            <div className="projects-heading">
              <p className="eyebrow section-index" data-reveal="aside">03 / Selected work</p>
              <div className="projects-heading__row">
                <h2 id="projects-title" className="editorial section-heading" data-reveal="mask">
                  Fresh from <em>our kitchen.</em>
                </h2>
                <div className="projects-heading__aside" data-reveal="aside">
                  <p>A collection of ideas, identities, experiences and stories brought to life through creativity.</p>
                  <Link className="text-link" href="/work">View All Projects <span aria-hidden="true">&#8599;</span></Link>
                </div>
              </div>
            </div>
            <div className="projects-grid" data-stagger>
              {featuredProjects.map((project) => (
                <ProjectPreview key={project.id} project={project} total={featuredProjects.length} />
              ))}
            </div>
            <p className="projects-note">Concept and development studies shown. Client work will appear here when approved.</p>
          </div>
        </section>
        <Differentiators />
        <BrandRecipeSlot />
        <ClosingCta />
      </HomeMotion>
    </main>
  );
}
