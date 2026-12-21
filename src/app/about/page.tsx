import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeMotion } from '@/components/HomeMotion';
import { EditorialArtwork } from '@/components/EditorialArtwork';
import { loadSiteSettings } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Meet Salt Story Studio, an independent creative and digital marketing studio based in Bengaluru, India.',
  openGraph: { title: 'About Us | Salt Story Studio', description: 'An independent creative and digital marketing studio based in Bengaluru, India.', type: 'website' },
};

export default async function AboutPage() {
  const settings = await loadSiteSettings();
  const aboutPageContent = settings.about;
  const coreValues = settings.coreValues;
  const teamDepartments = settings.teamDepartments;
  return (
    <HomeMotion>
      <main id="main" className="about-page">
        <section className="about-hero tone-buttermilk">
          <div className="container about-hero__grid">
            <div className="about-hero__copy">
              <p className="eyebrow" data-reveal="type">Independent creative studio <span aria-hidden="true">/</span> Bengaluru, India</p>
              <h1 className="editorial" data-reveal="mask">{aboutPageContent.hero.title}</h1>
              <p className="about-hero__intro" data-reveal="aside">{aboutPageContent.hero.introduction}</p>
              <Link className="text-link" href="#our-story">Get to know the studio <span aria-hidden="true">↘</span></Link>
            </div>
            <EditorialArtwork variant={1} label="A point of view taking shape" />
            <span className="about-hero__margin-note" aria-hidden="true">A LITTLE SALT / A BETTER STORY</span>
          </div>
        </section>

        <section className="about-story section-pad tone-blue" id="our-story" aria-labelledby="about-story-title">
          <div className="container about-story__grid">
            <p className="section-index" data-reveal="type">01 / Our story</p>
            <div className="about-story__body">
              <h2 id="about-story-title" className="editorial section-heading" data-reveal="mask">{aboutPageContent.story.thesis}</h2>
              <div className="about-story__copy" data-stagger>
                {aboutPageContent.story.paragraphs.map((paragraph) => <p key={paragraph} data-stagger-item>{paragraph}</p>)}
              </div>
            </div>
          </div>
        </section>

        <section className="about-salt section-pad tone-buttermilk" aria-labelledby="about-salt-title">
          <div className="container about-salt__grid">
            <EditorialArtwork variant={2} label="Small details, larger meaning" />
            <div>
              <p className="section-index" data-reveal="type">02 / Why salt?</p>
              <h2 id="about-salt-title" className="editorial section-heading" data-reveal="mask">{aboutPageContent.whySalt.title}</h2>
              <p className="about-salt__copy" data-reveal="aside">{aboutPageContent.whySalt.body}</p>
            </div>
          </div>
        </section>

        <section className="mission-vision section-pad tone-burgundy" aria-labelledby="mission-title">
          <div className="container">
            <div className="mission-vision__intro"><p className="section-index" data-reveal="type">03 / Direction</p><p className="eyebrow">A starting point for the studio</p></div>
            <div className="mission-vision__grid">
              <article data-reveal="mask"><span className="mission-vision__number">01</span><p className="eyebrow">Our mission</p><h2 id="mission-title" className="editorial">{aboutPageContent.missionVision.mission}</h2><span className="mission-vision__mark" aria-hidden="true">↗</span></article>
              <article data-reveal="aside"><span className="mission-vision__number">02</span><p className="eyebrow">Our vision</p><h2 className="editorial">{aboutPageContent.missionVision.vision}</h2><span className="mission-vision__mark" aria-hidden="true">✳</span></article>
            </div>
          </div>
        </section>

        <section className="about-philosophy section-pad tone-blue" aria-labelledby="philosophy-title">
          <div className="container about-philosophy__grid">
            <p className="section-index" data-reveal="type">04 / Our philosophy</p>
            <div><h2 id="philosophy-title" className="editorial section-heading" data-reveal="mask">{aboutPageContent.philosophy.title}</h2><p className="about-philosophy__copy" data-reveal="aside">{aboutPageContent.philosophy.body}</p></div>
          </div>
        </section>

        <section className="values-section section-pad tone-buttermilk" aria-labelledby="values-title">
          <div className="container values-section__grid">
            <div className="values-section__heading"><p className="section-index" data-reveal="type">05 / What guides us</p><h2 id="values-title" className="editorial section-heading" data-reveal="mask">Values with a point of view.</h2></div>
            <ol className="values-list" data-stagger>{coreValues.map((value, index) => <li key={value.id} data-stagger-item><span>{String(index + 1).padStart(2, '0')}</span><h3 className="editorial">{value.name}</h3><p>{value.note}</p><i aria-hidden="true">✳</i></li>)}</ol>
          </div>
        </section>

        <section className="founder-section section-pad tone-blue" aria-labelledby="founder-title">
          <div className="container founder-section__grid">
            <div className="founder-portrait" aria-label="Founder portrait placeholder">
              <span className="founder-portrait__index">FOUNDER / PORTRAIT PENDING</span>
              <div className="founder-portrait__monogram editorial" aria-hidden="true">L<span>P</span>A</div>
              <svg viewBox="0 0 400 320" aria-hidden="true"><path d="M28 250C100 15 215 332 372 62"/><path d="M54 286C152 35 224 306 345 30"/></svg>
              <span className="founder-portrait__caption">Development placeholder · approved portrait to come</span>
            </div>
            <div className="founder-section__copy">
              <p className="section-index" data-reveal="type">06 / Founder&apos;s note</p>
              <div className="founder-note" data-stagger>
                {aboutPageContent.founder.note.map((paragraph) => <p key={paragraph} data-stagger-item>{paragraph}</p>)}
              </div>
              <p className="eyebrow">{aboutPageContent.founder.role}</p>
              <h2 id="founder-title" className="editorial">{aboutPageContent.founder.name}</h2>
            </div>
          </div>
        </section>

        <section className="departments-section section-pad tone-buttermilk" aria-labelledby="departments-title">
          <div className="container departments-section__grid">
            <div><p className="section-index" data-reveal="type">07 / How we work together</p><h2 id="departments-title" className="editorial section-heading" data-reveal="mask">Different minds. Shared direction.</h2><p className="departments-section__note">Our disciplines come together around the needs of each project.</p></div>
            <ol className="department-list" data-stagger>{teamDepartments.map((department) => <li key={department.id} data-stagger-item><span>{department.index}</span><h3 className="editorial">{department.name}</h3><i aria-hidden="true">↗</i></li>)}</ol>
          </div>
        </section>

        <section className="page-closing section-pad tone-burgundy" aria-labelledby="about-closing-title">
          <div className="container page-closing__inner"><p className="eyebrow">A good story can start anywhere</p><h2 id="about-closing-title" className="editorial">Bring us the beginning.</h2><Link href="/contact" className="button button--light button--sweep">Let&apos;s talk <span aria-hidden="true">↗</span></Link></div>
        </section>
      </main>
    </HomeMotion>
  );
}
