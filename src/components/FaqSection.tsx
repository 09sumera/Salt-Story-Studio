import type { FaqDTO } from '@/lib/repositories/faqs';

export function FaqSection({ faqs }: { faqs: readonly FaqDTO[] }) {
  return (
    <section className="faq-section section-pad tone-blue" aria-labelledby="faq-title">
      <div className="container faq-section__grid">
        <div>
          <p className="section-index">Questions &amp; clarity</p>
          <h2 id="faq-title" className="editorial section-heading">Frequently asked.</h2>
        </div>
        {faqs.length === 0 ? (
          <div className="faq-empty">
            <p>Approved studio FAQs will appear here once published from the CMS.</p>
          </div>
        ) : (
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details key={faq.id} className="faq-item">
                <summary>
                  <span className="faq-item__num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="faq-item__q editorial">{faq.question}</span>
                  <span className="faq-item__plus" aria-hidden="true">+</span>
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
