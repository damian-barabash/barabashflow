// Which mascot scene stands next to the description of a service.
const ART: Record<string, string> = {
  'strony-internetowe': '03-wireframe',
  'sklepy-internetowe': '24-ecommerce',
  'platformy-i-aplikacje': '15-development',
  'cms-seo-opieka': '29-seo',
};
const ORDER = Object.values(ART);
export const serviceArt = (slug: string, i: number) => ART[slug] || ORDER[Math.max(0, i) % ORDER.length];
