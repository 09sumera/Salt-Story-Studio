import Image from 'next/image';
import { KitchenArtwork } from '@/components/kitchen/KitchenArtwork';
import type { KitchenService } from '@/data/kitchen-services';
import type { ServiceSlug } from '@/types/content';

interface ServicePhotoConfig {
  src: string;
  alt: string;
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait';
  caption: string;
}

const SERVICE_PHOTOS: Partial<Record<ServiceSlug, ServicePhotoConfig>> = {
  'branding-strategy': {
    src: '/assets/services/branding-strategy.png',
    alt: 'Dark chalk brand strategy diagram illustrating how brand connects to value, strategy, logo, marketing, advertising, identity, trust, and design',
    width: 1536,
    height: 1024,
    orientation: 'landscape',
    caption: 'Brand strategy study',
  },
  'content-creation': {
    src: '/assets/services/content-creation.png',
    alt: 'Dark production desk with a camera and boom mic, editing laptop showing a video timeline, storyboard sketches, and drawing tablet under warm crimson light',
    width: 1536,
    height: 1024,
    orientation: 'landscape',
    caption: 'Production studio desk',
  },
  'graphic-design': {
    src: '/assets/services/graphic-design.png',
    alt: 'Creative graphic design workspace with a desk lamp, laptop displaying geometric poster layouts, color swatch fan, stylus tablet, and pegboard under subtle crimson lighting',
    width: 1024,
    height: 1535,
    orientation: 'portrait',
    caption: 'Design studio workspace',
  },
};

export function ServiceArtwork({
  service,
  priority = false,
}: {
  service: KitchenService;
  priority?: boolean;
}) {
  const photo = SERVICE_PHOTOS[service.slug];

  if (photo) {
    return (
      <figure
        className={`service-art service-art--photo service-art--${photo.orientation} service-art--${service.visual}`}
        data-reveal="mask"
      >
        <div className="service-art__photo-frame">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            priority={priority}
            loading={priority ? undefined : 'lazy'}
            sizes={
              photo.orientation === 'portrait'
                ? '(max-width: 680px) 88vw, (max-width: 1100px) 42vw, 460px'
                : '(max-width: 680px) 92vw, (max-width: 1100px) 48vw, 620px'
            }
            className="service-art__photo"
          />
          <span className="service-art__edge" aria-hidden="true" />
        </div>
        <figcaption className="service-art__photo-caption">
          <span>{String(service.displayOrder + 1).padStart(2, '0')} / {service.title}</span>
          <span>{photo.caption}</span>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className={`service-art service-art--${service.visual}`} aria-label={`${service.title} conceptual artwork`}>
      <span className="service-art__folio" aria-hidden="true">{String(service.displayOrder + 1).padStart(2, '0')} / SERVICE STUDY</span>
      <div className="service-art__canvas"><KitchenArtwork visual={service.visual} /></div>
      <figcaption><span>{service.title}</span><span>Conceptual studio artwork</span></figcaption>
    </figure>
  );
}
