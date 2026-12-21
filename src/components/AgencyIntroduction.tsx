import { AmbientStarfield } from '@/components/three/AmbientStarfield';

export function AgencyIntroduction() {
  return (
    <section className="agency-intro noir-section section-pad" aria-labelledby="intro-title">
      <AmbientStarfield density={65} />
      <div className="container agency-intro__grid">
        <p className="eyebrow section-index" data-reveal="aside">01 / The studio</p>
        <div className="agency-intro__body">
          <h2 id="intro-title" className="editorial section-heading" data-reveal="mask">
            Not just another <em>marketing agency.</em>
          </h2>
          <p className="agency-intro__thesis" data-reveal="type">
            The world doesn&apos;t need more content. It needs better stories.
          </p>
          <div className="agency-intro__copy" data-reveal="aside">
            <p>At Salt Story Studio, we bring together creative thinking, strategic communication and digital expertise to help businesses discover their identity, communicate their value and build meaningful relationships with their audiences.</p>
            <p>From building brands from scratch to helping established businesses find their next chapter, we bring the right ingredients together.</p>
          </div>
          <p className="agency-intro__meta" aria-hidden="true">Just as a little salt transforms a dish, thoughtful creativity transforms a brand.</p>
        </div>
      </div>
    </section>
  );
}
