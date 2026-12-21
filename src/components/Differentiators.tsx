import { AmbientStarfield } from '@/components/three/AmbientStarfield';

const points = [
  { title: 'Strategy before aesthetics.', detail: 'Every visual decision starts with clear positioning, audience understanding, and a sharp point of view.' },
  { title: 'Originality over templates.', detail: 'Tailored visual systems, bespoke storytelling, and custom digital craft designed to stand apart.' },
  { title: 'Creativity with purpose.', detail: 'Work built to look remarkable and drive real attention, recall, and measurable brand momentum.' },
  { title: 'Everything under one roof.', detail: 'Branding, content, design, social, web, and performance moving together with one coherent voice.' },
  { title: 'Collaborative partnerships.', detail: 'Direct access to creative thinking with transparent feedback loops from first spark to final launch.' },
  { title: 'Tailored to your business.', detail: 'No recycled agency playbook — every brand receives the exact mix of ingredients its stage demands.' },
];

export function Differentiators() {
  return (
    <section className="difference-section noir-section section-pad" aria-labelledby="difference-title">
      <AmbientStarfield density={120} className="difference-starfield" />
      <div className="container difference-container">
        <div className="difference-heading">
          <p className="eyebrow section-index" data-reveal="aside">04 / Why Salt Story Studio</p>
          <h2 id="difference-title" className="editorial section-heading" data-reveal="mask">
            The difference is in <em>the ingredients.</em>
          </h2>
        </div>

        <ol className="difference-grid" data-stagger>
          {points.map((point, index) => (
            <li key={point.title} className="difference-card" data-stagger-item>
              <span className="difference-card__num">{index + 1}</span>
              <h3 className="editorial">{point.title}</h3>
              <p>{point.detail}</p>
            </li>
          ))}
        </ol>

        <p className="difference-footnote">A good partnership starts with a good conversation.</p>
      </div>
    </section>
  );
}
