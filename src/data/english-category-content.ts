export type FaqSegment = string | { text: string; href: string };

export interface FaqItem {
  question: string;
  answer: FaqSegment[];
}

export interface RelatedLink {
  label: string;
  href: string;
}

export interface CategoryCardCopy {
  title: string;
  description: string;
}

export interface EnglishCategoryContent {
  title: string;
  description: string;
  h1: string;
  intro: string;
  points: string[];
  cards: Record<string, CategoryCardCopy>;
  faqs: FaqItem[];
  relatedLinks: RelatedLink[];
}

export const englishCategorySlugs = [
  'cold-mix-asphalt',
  'pavement-sealcoat',
  'asphalt-additives',
] as const;

export type EnglishCategorySlug = (typeof englishCategorySlugs)[number];

export function faqAnswerText(item: FaqItem) {
  return item.answer.map((segment) => (typeof segment === 'string' ? segment : segment.text)).join('');
}

export const englishCategoryPages: Record<EnglishCategorySlug, EnglishCategoryContent> = {
  'cold-mix-asphalt': {
    title: 'Cold Mix Asphalt Supplier — Bulk & Bagged Cold Patch',
    description:
      'Buy cold mix asphalt (cold patch) in bulk: bagged, all-weather pothole repair material, no heating needed. Manufacturer pricing, request a quote.',
    h1: 'Cold Mix Asphalt (Cold Patch) for Pothole & Utility Cut Repair',
    intro:
      'Our cold mix asphalt is a ready-to-use cold patch material for pothole repair, utility cut reinstatement and winter patching — place it straight from the bag, compact, and open to traffic. No heating, no mixing plant, no tack coat. Contact us for bagging, pallet and private-label options.',
    points: [
      'All-weather placement',
      'Standard and capsule pressure-sensitive variants',
      'Private-label options for distributors',
    ],
    cards: {
      'standard-cold-patch': {
        title: 'Standard Cold Mix Asphalt',
        description:
          'Ready-to-use bagged cold patch for pothole and utility cut repair, with no heating or tack coat required.',
      },
      'capsule-pressure-cold-patch': {
        title: 'YD-03 Capsule Pressure-Sensitive Cold Patch',
        description:
          'A pressure-sensitive cold patch variant that uses capsule asphalt and a water-curing reaction during compaction.',
      },
    },
    faqs: [
      {
        question: 'How much material do I need per pothole?',
        answer: [
          'Estimate the repair volume first: volume = length × width × depth. Then convert volume to weight: weight = volume × compacted density. For example, a pothole 1.0 m long, 0.5 m wide and 0.10 m deep has a volume of 0.05 m³. Using an estimated compacted density of about 2.3 t/m³, the estimated weight is 0.05 × 2.3 = 0.115 t, or about 115 kg. This is an estimate only; actual compacted density depends on the product and site conditions.',
        ],
      },
      {
        question: 'Can it be applied in wet or cold conditions?',
        answer: [
          'Our cold mix asphalt is designed for all-weather placement, including wet or cold conditions. Prepare the repair area by removing loose material and standing water, then follow the product application guidance. Contact us if you need advice for a specific project condition.',
        ],
      },
      {
        question: 'What is the price per ton / per bag?',
        answer: [
          'Pricing depends on order quantity and destination port. Send us the required product, estimated quantity and destination port to request a quotation.',
        ],
      },
    ],
    relatedLinks: [
      {
        label: 'produce cold mix locally with our additive',
        href: '/products/category/asphalt-additives/',
      },
      {
        label: 'seal and protect repaired pavement',
        href: '/products/category/pavement-sealcoat/',
      },
      {
        label: 'Cold Mix vs Hot Mix',
        href: '/news/cold-mix-vs-hot-mix/',
      },
    ],
  },
  'pavement-sealcoat': {
    title: 'Pavement Sealcoat Supplier — Asphalt & Color Sealcoat',
    description:
      'Bulk pavement sealcoat manufacturer: asphalt-emulsion and color anti-skid sealcoat for parking lots and roads. Export packaging and quotes.',
    h1: 'Pavement Sealcoat for Parking Lots & Pavement Preservation',
    intro:
      'Shining Road pavement sealcoat protects and renews asphalt surfaces — parking lots, driveways, municipal roads — with asphalt-emulsion sealcoat and a water-based color anti-skid system, for sealcoating contractors and distributors.',
    points: [
      'Asphalt-emulsion sealcoat for parking lots, driveways and roads',
      'Water-based color decorative anti-skid sealcoat for suitable pavement surfaces',
    ],
    cards: {
      'black-pavement-sealcoat': {
        title: 'Black Pavement Sealcoat',
        description:
          'Asphalt-emulsion sealcoat for renewing and protecting parking lots, driveways and roads.',
      },
      'color-pavement-sealcoat': {
        title: 'Color Pavement Sealcoat',
        description:
          'Water-based color anti-skid system for decorative and functional pavement surfaces.',
      },
    },
    faqs: [
      {
        question: 'Coal tar vs asphalt emulsion — which should I choose?',
        answer: [
          'Coal tar sealers have traditionally offered strong fuel and chemical resistance and a deep black finish, but they contain higher levels of PAHs. Asphalt-emulsion sealers generally have lower PAH content and can offer flexibility through freeze-thaw cycles. Check local regulations and project requirements before choosing. See our ',
          {
            text: 'Pavement Sealer Selection Guide: Coal Tar vs Asphalt Emulsion',
            href: '/news/choosing-crack-sealer-guide/',
          },
          ' for a comparison.',
        ],
      },
      {
        question: 'Can color sealcoat be used on concrete?',
        answer: [
          'Color anti-skid sealcoat can be used on suitable concrete surfaces where the substrate is sound, clean and properly prepared. Suitability depends on the surface condition, coating system and site requirements. Contact us with your project details for guidance.',
        ],
      },
      {
        question: 'How do I order for export?',
        answer: [
          'Send your required product, estimated quantity and destination port. Contact us for packaging and export options and a quotation.',
        ],
      },
    ],
    relatedLinks: [
      {
        label: 'Cold Mix Asphalt',
        href: '/products/category/cold-mix-asphalt/',
      },
      {
        label: 'Pavement Sealer Selection Guide: Coal Tar vs Asphalt Emulsion',
        href: '/news/choosing-crack-sealer-guide/',
      },
      {
        label: 'Asphalt Additives',
        href: '/products/category/asphalt-additives/',
      },
    ],
  },
  'asphalt-additives': {
    title: 'Asphalt Additives Manufacturer — Cold Mix & Warm Mix',
    description:
      'Cold mix asphalt additive concentrate, warm mix additive and recycling agent from the manufacturer. Produce cold patch locally with your own aggregate.',
    h1: 'Asphalt Additives: Cold Mix, Warm Mix & Recycling Agent',
    intro:
      'Produce cold mix asphalt locally with our additive concentrate using your local aggregate and bitumen, cutting freight cost versus importing finished bags. We also supply warm mix additive and asphalt recycling agent for RAP.',
    points: [
      'Cold mix additive concentrate for local production',
      'Warm mix additive for lower-temperature asphalt production',
      'Recycling agent that restores aged binder in RAP',
    ],
    cards: {
      'cold-mix-additive': {
        title: 'Cold Mix Additive',
        description:
          'Concentrated additive for producing cold patch locally with your own aggregate and bitumen.',
      },
      'warm-mix-additive': {
        title: 'Warm Mix Additive',
        description:
          'Asphalt additive designed to improve workability and compaction at lower production temperatures.',
      },
      'asphalt-recycling-agent': {
        title: 'Recycling Agent',
        description: 'Restores aged binder in RAP.',
      },
    },
    faqs: [
      {
        question: 'Why produce cold mix locally instead of importing bags?',
        answer: [
          'Finished cold mix contains aggregate, which is heavy and costly to transport. Producing locally with our additive concentrate lets you use local aggregate and bitumen, reducing freight cost compared with importing finished bags. Total savings depend on local material costs, energy, labour and logistics.',
        ],
      },
      {
        question: 'Do you offer technology licensing / local production support?',
        answer: [
          'Yes. We offer technology licensing and local production support for manufacturers and distributors. Read our ',
          {
            text: 'technology licensing program overview',
            href: '/news/technology-licensing-launch/',
          },
          ', then contact us with your target market and production plans.',
        ],
      },
      {
        question: 'How do I get dosage and pricing?',
        answer: [
          'Contact us for technical documentation and pricing. The appropriate addition level depends on your aggregate, bitumen and production process, and should be confirmed through mix design and plant trials. Please include your target application, estimated quantity and destination port.',
        ],
      },
    ],
    relatedLinks: [
      {
        label: 'Cold Mix Asphalt',
        href: '/products/category/cold-mix-asphalt/',
      },
      {
        label: 'technology licensing program',
        href: '/news/technology-licensing-launch/',
      },
      {
        label: 'Shining Road Technology homepage',
        href: '/',
      },
    ],
  },
};
