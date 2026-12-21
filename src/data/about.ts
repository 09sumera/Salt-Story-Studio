import type { CoreValue, TeamDepartment, TeamMemberRecord } from '@/types/pages';

export const aboutPageContent = {
  hero: {
    title: 'Every great story needs a little salt.',
    introduction: 'Salt Story Studio is an independent creative and digital marketing studio based in Bengaluru, India.',
  },
  story: {
    thesis: 'The world doesn\'t need more content. It needs better stories.',
    paragraphs: [
      'At Salt Story Studio, we bring together creative thinking, strategic communication and digital expertise to help businesses discover their identity, communicate their value and build meaningful relationships with their audiences.',
      'From building brands from scratch to helping established businesses find their next chapter, we bring the right ingredients together.',
    ],
  },
  whySalt: {
    title: 'A little can change the whole story.',
    body: 'Salt is our metaphor for the thoughtful details that bring a brand into focus: a point of view, a useful idea, a clear voice and a feeling worth remembering. We bring those creative ingredients together with care and purpose.',
  },
  missionVision: {
    approvalStatus: 'client-supplied' as const,
    mission: 'To help businesses discover their unique identity and communicate it through thoughtful strategy, meaningful storytelling and impactful creative experiences.',
    vision: 'To become a trusted creative partner for ambitious businesses by building distinctive, culturally relevant and commercially meaningful brands.',
  },
  philosophy: {
    title: 'Make it mean something.',
    body: 'Good creative work starts with listening. Strategy gives it direction; original ideas give it distinction; thoughtful design and communication help it connect. We work with clients as collaborators, shaping the work around their business and audience.',
  },
  founder: {
    name: 'Likhith P Arya',
    role: 'Founder, Salt Story Studio',
    note: [
      'I started Salt Story Studio with the belief that businesses deserve more than just good-looking content. They deserve an identity, a voice and a story that genuinely represents who they are.',
      "Coming from a background in graphic and communication design, photography and visual storytelling, I've always been fascinated by how creativity can influence the way people perceive and connect with brands.",
      'Salt Story Studio is an extension of that belief — a space where creativity, strategy and meaningful storytelling come together.',
    ],
    portraitStatus: 'pending-approval' as const,
  },
} as const;

export const coreValues: readonly CoreValue[] = [
  { id: 'creativity', name: 'Creativity', note: 'Make room for original thinking.' },
  { id: 'authenticity', name: 'Authenticity', note: 'Let the work sound and feel like you.' },
  { id: 'curiosity', name: 'Curiosity', note: 'Ask better questions before making.' },
  { id: 'collaboration', name: 'Collaboration', note: 'Build the work together.' },
  { id: 'integrity', name: 'Integrity', note: 'Be clear, considered and accountable.' },
  { id: 'impact', name: 'Impact', note: 'Give every idea a reason to be there.' },
];

export const teamDepartments: readonly TeamDepartment[] = [
  { id: 'strategy-client-servicing', name: 'Strategy & Client Servicing', index: '01' },
  { id: 'branding-creative-design', name: 'Branding & Creative Design', index: '02' },
  { id: 'content-production', name: 'Content & Production', index: '03' },
  { id: 'social-digital-marketing', name: 'Social Media & Digital Marketing', index: '04' },
  { id: 'website-development-ui-ux', name: 'Website Development & UI/UX', index: '05' },
];

// Intentionally empty until the client supplies approved team member details.
export const teamMembers: readonly TeamMemberRecord[] = [];
