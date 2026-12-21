const paths = [
  'M28 238 C92 58 170 338 252 112 S377 296 452 53',
  'M35 84 C144 196 112 312 238 205 S336 80 454 303',
  'M40 278 L124 78 L204 278 L284 78 L366 278 L450 78',
  'M34 168 C119 168 118 64 204 64 S289 272 372 272 S410 168 462 168',
  'M40 88 H450 V292 H40 Z M104 128 H386 V252 H104 Z',
  'M40 260 C115 260 130 82 220 82 S321 260 450 260 M40 120 C145 120 326 300 450 120',
  'M42 264 L130 78 L217 264 L305 78 L455 264 M40 168 H458',
];

export function EditorialArtwork({ variant, label }: { variant: number; label: string }) {
  const path = paths[(variant - 1) % paths.length];
  return (
    <figure className={`editorial-art editorial-art--${variant}`} aria-label={`${label} conceptual artwork`}>
      <svg viewBox="0 0 500 340" fill="none" role="img" aria-hidden="true">
        <path className="editorial-art__line editorial-art__line--one" d={path} />
        <path className="editorial-art__line editorial-art__line--two" d={paths[(variant + 1) % paths.length]} />
        <circle className="editorial-art__orbit" cx={variant % 2 ? '365' : '130'} cy={variant % 2 ? '90' : '245'} r="48" />
        <circle className="editorial-art__point" cx={variant % 2 ? '365' : '130'} cy={variant % 2 ? '90' : '245'} r="5" />
        <text className="editorial-art__index" x="30" y="320">{String(variant).padStart(2, '0')} / STUDY</text>
      </svg>
      <figcaption><span>{label}</span><span>Conceptual study</span></figcaption>
    </figure>
  );
}
