export interface ServiceItem {
  id: string;
  code: string;
  tag: string;
  title: string;
  shortTitle: string;
  tagline: string;
  category: 'commercial' | 'agricultural';
  description: string;
  image: string;
  videoUrl?: string;
  accentBg: string;
  highlights: string[];
}

export interface InspectionPlan {
  id: string;
  name: string;
  badge?: string;
  cadence: string;
  summary: string;
  deliverables: string[];
  highlighted?: boolean;
}

/**
 * Replace with your official Google Business Profile Place ID once created
 * (e.g. "ChIJ...") so the Review button opens Google's exact "Write a review" modal:
 * https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID
 */
export const GOOGLE_BUSINESS_PLACE_ID = '';

export function getGoogleReviewDirectUrl(): string {
  if (GOOGLE_BUSINESS_PLACE_ID.trim()) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(
      GOOGLE_BUSINESS_PLACE_ID.trim()
    )}`;
  }
  return 'https://www.google.com/search?q=Agrithon+Fumigators+Company+Limited+Uganda+reviews';
}

export const IMAGES = {
  orangeSpecialist: '/src/assets/images/editorial_orange_specialist_1796767023625.jpg',
  fumigationMacro: '/src/assets/images/editorial_fumigation_macro_1796767024533.jpg',
  soilScience: '/src/assets/images/editorial_soil_science_1796767023884.jpg',
  vetPortrait: '/src/assets/images/editorial_vet_portrait_1796767024615.jpg',
  agroFlatlay: '/src/assets/images/editorial_agro_flatlay_1796767024114.jpg',
  sanitationClean: '/src/assets/images/editorial_sanitation_clean_1796767024785.jpg',
  heroFarm: '/src/assets/images/hero_agrithon_farm_1796766468245.jpg',
  fumigationField: '/src/assets/images/service_fumigation_1796766468988.jpg',
  soilField: '/src/assets/images/service_soil_testing_1796766468609.jpg',
  cesspoolTruck: '/src/assets/images/service_cleaning_cesspool_1796766469160.jpg',
  vetField: '/src/assets/images/service_veterinary_1796766469040.jpg',
  agroShowroom: '/src/assets/images/service_agro_inputs_1796766469571.jpg',
  // Newly generated unbranded clean custom studio visuals
  cockroachBot: '/src/assets/images/cockroach_bot_avatar_1796772952972.jpg',
  livingBeforePests: '/src/assets/images/living_before_intense_1796778715704.jpg',
  livingAfterClean: '/src/assets/images/living_room_after_same_person_clean_1796774288879.jpg',
  noSharedSpacePests: '/src/assets/images/no_shared_space_pests_wide_1796775359919.jpg',
  pestKnockoutSpecialist: '/src/assets/images/pest_knockout_specialist_1796772955025.jpg',
  mosquitoBehindBars: '/src/assets/images/mosquito_mugshot_clean_1796774298952.jpg',
  // Clean unbranded user-uploaded macro photos
  termitesMagnifier: '/assets/aistudio/7_5472c1ce.PNG',
  funnyFly: '/assets/aistudio/10_9e7d3785.PNG',
  knockoutPoster: '/assets/aistudio/3_347aab48.PNG',
  // Trimmed & unbranded user-uploaded videos
  heroProtectVideo: '/assets/aistudio/trimmed/hero_protect_clean.mp4',
  cockroachVideo: '/assets/aistudio/ms1700814_ssspin.io_1796772557_adecdba5.mp4',
  fieldSprayVideo: '/assets/aistudio/trimmed/gateway_spray_clean.mp4',
  // Newly uploaded service videos per user request
  pestControlVideo: '/assets/aistudio/PontingClarke_ssspin.io_1796772510_c8545613.mp4',
  vetVideo: '/assets/aistudio/creattie__ssspin.io_1796774798_e406975e.mp4',
  agroSuppliesVideo: '/assets/aistudio/agriplanting_ssspin.io_1796774551_b0e2955f.mp4',
};

/**
 * Returns optimal object-position class per asset so heads, faces, and focal subjects
 * are never cropped inside square, portrait, or landscape containers.
 */
export function getMediaObjectPosition(src: string): string {
  if (src === IMAGES.noSharedSpacePests) {
    return 'object-[50%_64%]';
  }
  if (src === IMAGES.mosquitoBehindBars) {
    return 'object-[50%_40%]';
  }
  if (src === IMAGES.heroProtectVideo) {
    return 'object-[50%_26%]';
  }
  if (src === IMAGES.fieldSprayVideo) {
    return 'object-[50%_18%]';
  }
  if (
    src === IMAGES.vetPortrait ||
    src === IMAGES.vetField ||
    src === IMAGES.orangeSpecialist ||
    src === IMAGES.pestKnockoutSpecialist ||
    src === IMAGES.fumigationField
  ) {
    return 'object-[50%_16%]';
  }
  if (
    src === IMAGES.termitesMagnifier ||
    src === IMAGES.cockroachBot ||
    src === IMAGES.cockroachVideo
  ) {
    return 'object-[50%_30%]';
  }
  if (src === IMAGES.funnyFly) {
    return 'object-[60%_40%]';
  }
  if (src === IMAGES.knockoutPoster) {
    return 'object-center';
  }
  return 'object-center';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'fumigation',
    code: '01',
    tag: '@fumigation',
    title: 'Fumigation & Pest Control',
    shortTitle: 'Fumigation',
    tagline: 'Termites, bedbugs & structural barriers.',
    category: 'commercial',
    description:
      'Targeted structural fumigation, termite soil barriers, grain silo treatment, and residential pest eradication across Uganda.',
    image: IMAGES.fumigationField,
    videoUrl: IMAGES.pestControlVideo,
    accentBg: '#FF5A1F',
    highlights: [
      'Termite & wood-borer barrier treatment',
      'Bedbug, cockroach & rodent eradication',
      'Warehouse & grain storage fumigation',
    ],
  },
  {
    id: 'soil-testing',
    code: '02',
    tag: '@soil-lab',
    title: 'Soil Testing & Sampling',
    shortTitle: 'Soil Testing',
    tagline: 'GPS pH & NPK lab analysis.',
    category: 'agricultural',
    description:
      'Precision GPS-mapped core sampling and laboratory analysis of pH, NPK, organic carbon, and micronutrients for healthier Ugandan harvests.',
    image: IMAGES.soilScience,
    accentBg: '#0026FF',
    highlights: [
      'On-farm core sampling across Uganda',
      'Detailed pH, NPK & trace mineral analysis',
      'Tailored fertilizer blending recommendations',
    ],
  },
  {
    id: 'cleaning-cesspool',
    code: '03',
    tag: '@sanitation',
    title: 'Cleaning & Cesspool Emptying',
    shortTitle: 'Cesspool & Cleaning',
    tagline: 'Vacuum exhauster & deep sanitation.',
    category: 'commercial',
    description:
      'High-capacity vacuum exhauster trucks for septic & cesspool desludging alongside deep commercial and industrial sanitation.',
    image: IMAGES.sanitationClean,
    videoUrl: IMAGES.fieldSprayVideo,
    accentBg: '#111111',
    highlights: [
      'Rapid vacuum cesspool & septic emptying',
      'Post-construction & commercial deep cleaning',
      'Sanitary waste haulage & disinfection',
    ],
  },
  {
    id: 'veterinary',
    code: '04',
    tag: '@vet-care',
    title: 'Veterinary Services',
    shortTitle: 'Veterinary Care',
    tagline: 'Livestock clinical care & biosecurity.',
    category: 'agricultural',
    description:
      'Licensed livestock clinical care, dairy & beef herd vaccination schedules, tick control, and poultry farm biosecurity across Uganda.',
    image: IMAGES.vetField,
    videoUrl: IMAGES.vetVideo,
    accentBg: '#7C3AED',
    highlights: [
      'Herd vaccination & deworming schedules',
      'Dairy fertility & clinical farm visits',
      'Poultry & livestock biosecurity audits',
    ],
  },
  {
    id: 'agro-inputs',
    code: '05',
    tag: '@agro-inputs',
    title: 'Agro Inputs, Supplies & Consultancy',
    shortTitle: 'Agro Inputs',
    tagline: 'Certified seeds, sprayers & agronomy.',
    category: 'agricultural',
    description:
      'Certified hybrid seeds, crop protection products, fertilizers, sprayers, PPE, and hands-on agronomy advisory.',
    image: IMAGES.agroFlatlay,
    videoUrl: IMAGES.agroSuppliesVideo,
    accentBg: '#E11D74',
    highlights: [
      'Certified seeds & crop nutrition supplies',
      'Genuine herbicides, fungicides & sprayers',
      'End-to-end farm & agribusiness consultancy',
    ],
  },
];

export const INSPECTION_PLANS: InspectionPlan[] = [
  {
    id: 'one-time',
    name: 'One-Time',
    cadence: 'Single Site Assessment',
    summary: 'Ideal for urgent call-outs, single plots, homes, or targeted inspections.',
    deliverables: [
      'On-site specialist walk-through',
      'Detailed condition & sample scope',
      'Formal quotation issued after visit',
    ],
  },
  {
    id: 'quarterly',
    name: 'Quarterly',
    badge: 'Recommended',
    cadence: 'Seasonal Care Plan',
    summary: 'Scheduled year-round protection for estates, schools, lodges, and active farms.',
    deliverables: [
      '4 scheduled inspections per year',
      'Preventive barrier & health audits',
      'Priority field team dispatch',
    ],
    highlighted: true,
  },
  {
    id: 'annual-enterprise',
    name: 'Enterprise',
    cadence: 'Full Estate & Farm',
    summary: 'Comprehensive annual coverage for warehouses, plantations, and livestock ranches.',
    deliverables: [
      'Dedicated Agrithon lead specialist',
      'Compliance certificates for audits',
      'Combined pest & agronomy coverage',
    ],
  },
];

export const UGANDA_DISTRICTS = [
  'Kampala Central',
  'Wakiso / Entebbe',
  'Mukono',
  'Jinja',
  'Mbarara',
  'Masaka',
  'Gulu',
  'Mbale',
  'Fort Portal',
  'Lira',
  'Other District in Uganda',
];

export const TRUSTED_SECTORS = [
  'KAMPALA ESTATES',
  'UGANDA DAIRY FARMS',
  'GRAIN SILOS',
  'HOSPITALITY & LODGES',
  'SCHOOLS & COLLEGES',
  'AGRO PROCESSORS',
];

export const MOSAIC_TILES = [
  { src: IMAGES.termitesMagnifier, label: 'Termite Inspection', serviceId: 'fumigation' },
  { src: IMAGES.soilScience, label: 'Soil Analysis', serviceId: 'soil-testing' },
  { src: IMAGES.vetPortrait, label: 'Livestock Care', serviceId: 'veterinary' },
  { src: IMAGES.agroFlatlay, label: 'Certified Inputs', serviceId: 'agro-inputs' },
  { src: IMAGES.sanitationClean, label: 'Sanitation Fleet', serviceId: 'cleaning-cesspool' },
  { src: IMAGES.funnyFly, label: 'Active Pest Chase & Control', serviceId: 'fumigation' },
  { src: IMAGES.knockoutPoster, label: 'First Round Knockout', serviceId: 'fumigation' },
  { src: IMAGES.mosquitoBehindBars, label: 'Malaria Vector Shield', serviceId: 'fumigation' },
  { src: IMAGES.pestKnockoutSpecialist, label: 'Fumigation Team', serviceId: 'fumigation' },
  { src: IMAGES.cesspoolTruck, label: 'Cesspool Vacuum', serviceId: 'cleaning-cesspool' },
  { src: IMAGES.vetField, label: 'Dairy Inspection', serviceId: 'veterinary' },
  { src: IMAGES.agroShowroom, label: 'Supply Center', serviceId: 'agro-inputs' },
  { src: IMAGES.heroFarm, label: 'Commercial Farms', serviceId: 'agro-inputs' },
];
