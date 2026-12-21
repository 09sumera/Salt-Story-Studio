# Salt Story Studio - Project Brief

Independent creative and digital marketing studio based in Bengaluru, India. Primary tagline: "A little salt. A better story." Secondary tagline: "Adding flavour to brands." The visual direction is editorial, experimental and premium while remaining approachable.

## Brand system

- Buttermilk `#FFF1B5`, Pastel Blue `#C1DBE8`, Old Burgundy `#43302E`
- Argent Light is the intended display face. The current editorial stack uses local serif fallbacks until licensed files are supplied.
- Open Sans is the supporting face. The current stack uses Arial fallback until approved font files or a delivery method are supplied.
- Creative direction: oversized editorial typography, asymmetric compositions, bold palette blocks, subtle grain and restrained motion.

## Mission, Vision & Founder's Note (client-supplied)

**Mission:** To help businesses discover their unique identity and communicate it through thoughtful strategy, meaningful storytelling and impactful creative experiences.

**Vision:** To become a trusted creative partner for ambitious businesses by building distinctive, culturally relevant and commercially meaningful brands.

**Founder's Note:**

> I started Salt Story Studio with the belief that businesses deserve more than just good-looking content. They deserve an identity, a voice and a story that genuinely represents who they are.
>
> Coming from a background in graphic and communication design, photography and visual storytelling, I've always been fascinated by how creativity can influence the way people perceive and connect with brands.
>
> Salt Story Studio is an extension of that belief — a space where creativity, strategy and meaningful storytelling come together.
>
> Likhith P Arya  
> Founder, Salt Story Studio

## Services & complete deliverables (76 total)

### 1. Branding & Brand Strategy (`branding-strategy` — 12 deliverables)

- Heading: We don't just design logos. We build identities.
- Description: We help businesses discover who they are, what they stand for and how they should communicate with the world.
- Deliverables: Brand research and discovery; Market and competitor analysis; Brand positioning; Brand naming; Logo design; Visual identity design; Brand guidelines; Brand storytelling; Tone of voice development; Packaging design; Rebranding; Brand communication strategy.

### 2. Social Media Marketing (`social-media-marketing` — 13 deliverables)

- Heading: Make people stop scrolling.
- Description: We create purposeful social media experiences that help brands build visibility, communicate consistently and connect with their audiences.
- Deliverables: Social media strategy; Instagram management; Facebook management; LinkedIn management; Content planning; Monthly content calendars; Content ideation; Caption writing; Reel strategy; Community management; Campaign planning; Trend research; Monthly analytics and reporting.

### 3. Content Creation & Production (`content-creation` — 15 deliverables)

- Heading: Stories are better when they are experienced.
- Description: We produce visual content that captures attention, communicates emotion and brings brands to life.
- Deliverables: Product photography; Food and beverage photography; Lifestyle photography; Commercial photography; Brand photography; Event photography; Videography; Brand films; Promotional videos; Instagram Reels; Short-form content; Creative direction; Storyboarding; Video editing; Post-production.

### 4. Graphic Design & Creative Communication (`graphic-design` — 12 deliverables)

- Heading: Design that does more than look good.
- Description: We develop distinctive visual communication that helps businesses stand out while maintaining consistency across every touchpoint.
- Deliverables: Social media creatives; Advertising creatives; Posters and banners; Brochures and catalogues; Menu design; Print advertisements; Outdoor advertising; Presentation design; Marketing collateral; Campaign design; Packaging graphics; Merchandise design.

### 5. Website Development & UI/UX (`website-development-ui-ux` — 12 deliverables)

- Heading: Digital experiences with personality.
- Description: We design intuitive, visually engaging and business-focused digital experiences.
- Deliverables: Website strategy; Website design; Website development; Landing page design; E-commerce websites; Mobile application UI design; UX research; Wireframing; Interactive prototyping; Responsive design; Website redesign; Website maintenance.

### 6. Performance & Digital Marketing (`performance-marketing` — 12 deliverables)

- Heading: Creativity backed by numbers.
- Description: We combine strategic communication, targeted advertising and data-driven decision-making to help businesses reach the right audience.
- Deliverables: Meta Ads; Google Ads; Lead generation; Audience research; Advertising strategy; Ad creative development; Retargeting campaigns; Campaign optimisation; Search engine optimisation; Local SEO; Google Business Profile optimisation; Analytics and reporting.

## Portfolio categories (9)

Branding, Graphic Design, Social Media, Photography, Videography, Packaging, UI/UX, Websites, Advertising Campaigns (plus `All Projects` view). Projects may belong to multiple categories. Conceptual and personal studies are explicitly labeled until approved commercial project assets and verified results are supplied.

## Application architecture

- Next.js App Router, TypeScript and Route Handlers for future server APIs
- MongoDB Atlas database `salt_story_studio`, accessed through Mongoose
- Server-only connection utility at `src/lib/db.ts`, with a process-level connection and promise cache
- Planned collections: `admins`, `services`, `projects`, `articles`, `team_members`, `industries`, `site_settings`, `faqs`, `media`
- Auth.js for future protected admin authentication; Cloudinary for future image and video storage (deferred to Phase K)
- Sanity CMS is not part of this project architecture. Client enquiry forms and careers pages remain on hold.
