export type ArenaCategoryId = 'Coding' | 'Marketing' | 'Sales';

export interface EarnArenaConfig {
  feePerCategory: number;
  FORM_ONE_CATEGORY_URL: string;
  FORM_TWO_CATEGORIES_URL: string;
  FORM_THREE_CATEGORIES_URL: string;
  prefillFieldId: string;
  instagramUrl: string;
  whatsappUrl: string;
}

export const EARNARENA_CONFIG: EarnArenaConfig = {
  feePerCategory: 99,
  FORM_ONE_CATEGORY_URL: '',
  FORM_TWO_CATEGORIES_URL: '',
  FORM_THREE_CATEGORIES_URL: '',
  prefillFieldId: '',
  instagramUrl: 'https://www.instagram.com/cyphrweb/',
  whatsappUrl: 'https://chat.whatsapp.com/FMRIkeHuOK45pKjLTabjZZ',
};

export const HERO_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCqb2P2HiV6zG28QBoza4A2sj3JVgv5mQcPZnHh4HDub7R82Vk0Th8GEFO5Jjj2BhdPKXUmQ651CWkdPYvSToq_pD9VCZJ9w3aO5Bde2rV4qfM8yobymG0siIYkyxg34RFysFjxBjofWOousmXz3ULDf5PkwQz6Vj8AceoysxwniI7W2kFWUY1-NTW3ceB2nDcroVBTwCg4LHIYtu4uMX09BaBkApO6MmkAQsPaBcaY4bYDqj9FEsdV';

export const TOP_50_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrC3fr5lXxEHa3onvOMqO171k_DneFQ_qsycQoFx4Y0vh73RMSqRATh97SMUrCN1MfMGE0v7LoE_rQ506BrFzUxJ9NV-St4e9RFpp2HttmyJicubGCfCg_3myqwW8XJHh649tm8ly1sryI-vTYw_3ZyyznQF0q-irUAMRdhljkXMwhCzlx4a2idQn2fxzYagnnIi-Em8e6YvUJyBbJojkNnjGXUQoo8038nTSoZ5_6V_3Ai4EJQe';

export const GOA_REWARD_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAteQ8y-PqnHYxlrPQW5Cy0wM39Ns_k6-1TGQ7HwQry-JRTQKmBv9PDYuBEtIeC53tEYzpZ2_DREuMf2IMJtHOGx8zSoBZm_XOynENQp3ZHei8GqISK95sCFpo8QKZLxBbbW4kcs3oZz2ER_2rYTqsPpDLh_H8hH6r1bV494MZQlOtCpfoTQvFUGNbaNNifkSSqhSmRxwTScYnaT1yARhn0STNCEOaxzZ07Y5yNKPwnI2Dv';

export interface SprintReward {
  id: string;
  sprintNumber: string;
  badgeText: string;
  headline: string;
  description: string;
  opportunities: string;
  imageUrl: string;
  imageAlt: string;
  borderClass: string;
  badgeClass: string;
  footerClass: string;
}

export const SPRINT_REWARDS: SprintReward[] = [
  {
    id: 'sprint-03',
    sprintNumber: 'Sprint 03',
    badgeText: "SPRINT 03 • WET'NJOY PASSES",
    headline: 'WORK HARD. SPLASH HARDER.',
    description: '10 Coding, 10 Marketing, and 10 Sales winner opportunities.',
    opportunities: '30 Opportunities',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrD0kyp6_hdb22Pz4ahud0vvIaxfQfmDYlBJnF28Af8Mka-Xu2u0nOksC53kteEvveVVCo7fp1EEeiXRwcpTR1kK2Qq8KzlbgB4NvgSA4Doxfj4TTIRJUosAkrI5nCT7OhI0ihsA_J-Lyz94h_ZweJ__rYxGz9pOh9iiLJgRPnUqvyhfggF8visfxDBCHkbAqBDvTaTwtCcSd85U60CjkOP3LihWivoabJucTTHCfvhPLLFQJxnx20iv',
    imageAlt: "Wet'nJoy water park slides and adventure",
    borderClass: 'border-electric-cyan',
    badgeClass: 'bg-electric-cyan text-on-electric-cyan',
    footerClass: 'bg-electric-blue text-on-electric-blue',
  },
  {
    id: 'sprint-02',
    sprintNumber: 'Sprint 02',
    badgeText: 'SPRINT 02 • DJ PARTY',
    headline: 'DROP THE BEAT. NOT YOUR AMBITION.',
    description: '10 Coding, 10 Marketing, and 10 Sales winner opportunities.',
    opportunities: '30 Opportunities',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDaHCJk05fSHuK7MmvltW6r_FBOBNGt5mJmo7Z_n4qTgZ-RuCW4lbfsKUnhHHquhaHaoxO-rK6wrmuY_cmaAEHlD2JNoCh8PgIr7Lg8w4BWaaNxyPbfWfb6G5AZzQMpC19533NnZ-PwzTpgs_-h7VAeHHBezCgyWLBTeBVRCq0Y_5WfA1uNn9GBZy95PuJMdoHzyj-UYIESc2WHCIRKx6-dLwi1zi7Fpn6sxmKlY4HXxtjN-6B8ffyi',
    imageAlt: 'DJ party concert with neon stage lighting',
    borderClass: 'border-electric-purple',
    badgeClass: 'bg-electric-pink text-on-electric-pink',
    footerClass: 'bg-electric-purple text-on-electric-purple',
  },
  {
    id: 'sprint-01',
    sprintNumber: 'Sprint 01',
    badgeText: 'SPRINT 01 • MOVIE TICKETS',
    headline: 'YOUR FIRST WIN DESERVES THE BIG SCREEN.',
    description: '10 Coding, 10 Marketing, and 10 Sales winner opportunities.',
    opportunities: '30 Opportunities',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCNjEz8F_BXW1-POSUO9t9ohVhSmX1W4cdjQVvgP2LHCXSyFPKZgEv188Md8L9iFxSYf1ome6Kgrr95i-t0KWXAN1baLvTpJCcQDIOnTvfZAgVQhpERZ3Fpuc8UQKMXMlHStYDTFRFB4mX8sEoknl1_MbanddFdjYKCS8kkg1XJf_O4KJO0OFM2rHeqAD6wCcZslLuKkFhfqTY_zjRHRLCeToWyIHK5zDDO0pOzOBFoRcNjPLw',
    imageAlt: 'Cinematic movie theatre screen and popcorn',
    borderClass: 'border-bright-yellow',
    badgeClass: 'bg-bright-yellow text-on-bright-yellow',
    footerClass: 'bg-deep-black border-t border-outline-variant text-bright-yellow',
  },
];

export interface ArenaCategory {
  id: ArenaCategoryId;
  badgeText: string;
  headline: string;
  description: string;
  ctaLabel: string;
  shortDesc: string;
  subcategories: string[];
  imageUrl: string;
  imageAlt: string;
  borderClass: string;
  accentBgClass: string;
  accentTextClass: string;
}

export const ARENA_CATEGORIES: ArenaCategory[] = [
  {
    id: 'Coding',
    badgeText: 'CODING',
    headline: 'BUILD SOMETHING THAT MATTERS.',
    description: 'Turn your technical skills into real-world projects and opportunities.',
    ctaLabel: "I'M A BUILDER →",
    shortDesc: 'Tech, AI & software builds.',
    subcategories: ['Full-Stack Web Apps', 'AI & Automation Tools', 'Mobile & UI Engineering'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAsDz-lwfp-5ju8YKGTVKgkFrMK5gLc1DcWFy3SOBMVMZxLFrqF_bCZ1IjIZbYkAwSkDxHItOBobArvOn0c4J8LnbBq8T2HgMUrXGNKSo7Bk2hbfIExSzP7A5-yBSqaxiGR-HBFzTbNtjUiVKgWiC-DWSInqkkwBzP9JM94xhYlAfGGts6pwE6qFNfcJOgswFPNe_p_TDc-hQ2ziiVbkiIPh99QjZxdJxgiRRPNoLqdPmNXEg',
    imageAlt: 'Software development and AI coding workspace',
    borderClass: 'border-electric-cyan',
    accentBgClass: 'bg-electric-cyan',
    accentTextClass: 'text-on-electric-cyan',
  },
  {
    id: 'Marketing',
    badgeText: 'MARKETING',
    headline: 'MAKE THE WORLD NOTICE.',
    description: 'Turn creativity, content and marketing skills into real-world impact.',
    ctaLabel: "I'M A CREATOR →",
    shortDesc: 'Content, social & campaigns.',
    subcategories: ['Short-Form Reels & Video', 'Brand Growth & Social', 'Performance Copy & Ads'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrATVc_Tc25mdafWx61kM8CCgxJT1mm6fs9IP7Td16-GNk--uzZCxObyzyNAzkeHhqEzLI0eTtzP9D9CWYnjlMed0ryrtDoWZATn12f2rdR_Ukw2ZyTFz_GFiVI-bDnuVvQx7UACHffBExerZa9Teznez8gK2NUaMCI8vO7CGX4gltfCcgvh4IhInq6cVwj9iWpPh5qg23QmCpPTKBFMJhgOV1pgtJoa6Ro4GIo-tnJnpVWxpHqpHw',
    imageAlt: 'Content creation, social media, and creative marketing studio',
    borderClass: 'border-electric-pink',
    accentBgClass: 'bg-electric-pink',
    accentTextClass: 'text-on-electric-pink',
  },
  {
    id: 'Sales',
    badgeText: 'SALES',
    headline: 'TURN CONVERSATIONS INTO OPPORTUNITIES.',
    description: 'Build communication, negotiation and client acquisition skills.',
    ctaLabel: "I'M A CLOSER →",
    shortDesc: 'Pitching & client deals.',
    subcategories: ['B2B Outreach & Pitching', 'Client Discovery & Closing', 'Partnership Acquisition'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrB_dA-YSKYm3u4z3pJux2o_sn91P5JLYbs83eewHD0FbzYIK6k53NOYLOYhvApxmvvdOdy-VgV4gXl3Sefp7M1wS6PIL0nb4ZFFh6_Tlrd4OqqmFkr83nl82UyKQQPM-v2xnDs_g0QvJcR3WEFqVCkcu_k2pHL6_edoV5mP_bR49vtKfUARa78zhN-ZS2Xmu9nHCTBIQeQz74e_XIAamdWJ-ruW7nVnHbPpREcPq1dQPTs',
    imageAlt: 'Business communication, negotiation, and client meetings',
    borderClass: 'border-electric-lime',
    accentBgClass: 'bg-electric-lime',
    accentTextClass: 'text-on-electric-lime',
  },
];

export interface SprintTimelineItem {
  sprintLabel: string;
  title: string;
  rewardLabel: string;
  marketingSalesDates: string;
  codingDates: string;
  labelColorClass: string;
  rewardBadgeClass: string;
  cardBorderClass: string;
}

export const SPRINT_TIMELINE: SprintTimelineItem[] = [
  {
    sprintLabel: 'SPRINT 01',
    title: 'THE KICKSTART',
    rewardLabel: 'Reward: Movie Tickets',
    marketingSalesDates: '02 Feb – 16 Feb 2027',
    codingDates: '12 Feb – 26 Feb 2027',
    labelColorClass: 'text-bright-yellow',
    rewardBadgeClass: 'bg-bright-yellow text-on-bright-yellow',
    cardBorderClass: 'border-outline-variant',
  },
  {
    sprintLabel: 'SPRINT 02',
    title: 'THE LEVEL UP',
    rewardLabel: 'Reward: DJ Party',
    marketingSalesDates: '19 Feb – 05 Mar 2027',
    codingDates: '01 Mar – 15 Mar 2027',
    labelColorClass: 'text-electric-pink',
    rewardBadgeClass: 'bg-electric-purple text-on-electric-purple',
    cardBorderClass: 'border-outline-variant',
  },
  {
    sprintLabel: 'SPRINT 03',
    title: 'THE BREAKOUT',
    rewardLabel: "Reward: Wet'nJoy Passes",
    marketingSalesDates: '08 Mar – 22 Mar 2027',
    codingDates: '18 Mar – 01 Apr 2027',
    labelColorClass: 'text-electric-cyan',
    rewardBadgeClass: 'bg-electric-cyan text-on-electric-cyan',
    cardBorderClass: 'border-outline-variant',
  },
  {
    sprintLabel: 'SPRINT 04',
    title: 'THE GRAND FINALE',
    rewardLabel: 'Reward: Goa Trip',
    marketingSalesDates: '25 Mar – 08 Apr 2027',
    codingDates: '04 Apr – 18 Apr 2027',
    labelColorClass: 'text-vibrant-orange',
    rewardBadgeClass: 'bg-vibrant-orange text-on-vibrant-orange',
    cardBorderClass: 'border-vibrant-orange',
  },
];

export interface MarqueeItem {
  text: string;
  textClass: string;
  symbol: string;
  symbolClass: string;
}

export const MARQUEE_ITEMS: MarqueeItem[] = [
  { text: 'YOUR SKILLS. YOUR ARENA.', textClass: 'text-on-surface', symbol: '✦', symbolClass: 'text-electric-pink' },
  { text: 'COLLEGE LIFE. UPGRADED.', textClass: 'text-electric-cyan', symbol: '⚡', symbolClass: 'text-electric-lime' },
  { text: 'BUILD SOMETHING BIG.', textClass: 'text-on-surface', symbol: '◆', symbolClass: 'text-bright-yellow' },
  { text: 'YOUR HUSTLE STARTS HERE.', textClass: 'text-electric-lime', symbol: '▲', symbolClass: 'text-electric-pink' },
  { text: 'GOA COULD BE YOUR NEXT BIG WIN.', textClass: 'text-vibrant-orange', symbol: '✦', symbolClass: 'text-electric-cyan' },
  { text: 'TURN SKILLS INTO OPPORTUNITIES.', textClass: 'text-on-surface', symbol: '⚡', symbolClass: 'text-electric-lime' },
  { text: 'STOP SCROLLING. START BUILDING.', textClass: 'text-electric-pink', symbol: '◆', symbolClass: 'text-bright-yellow' },
  { text: 'MAKE YOUR COLLEGE DAYS COUNT.', textClass: 'text-electric-cyan', symbol: '▲', symbolClass: 'text-electric-pink' },
  { text: "DON'T JUST WATCH. PARTICIPATE.", textClass: 'text-on-surface', symbol: '✦', symbolClass: 'text-electric-lime' },
  { text: 'YOUR NEXT BIG WIN STARTS HERE.', textClass: 'text-bright-yellow', symbol: '⚡', symbolClass: 'text-electric-cyan' },
  { text: 'ENTER. COMPETE. EARN.', textClass: 'text-electric-pink', symbol: '◆', symbolClass: 'text-on-surface' },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is EarnArena 2027?',
    answer:
      'EarnArena is a student competition focused on Coding, Marketing, Sales, real-world challenges and skill-based opportunities.',
  },
  {
    question: 'When does registration start?',
    answer: 'Registration opens on 1 January 2027 and closes on 1 February 2027.',
  },
  {
    question: 'Who can participate?',
    answer: 'Students who meet the official competition eligibility requirements can participate.',
  },
  {
    question: 'Can beginners participate?',
    answer: 'Yes. Beginners are welcome, subject to the official eligibility rules.',
  },
  {
    question: 'Can I participate in multiple categories?',
    answer: 'Yes. You can select one, two or all three main categories.',
  },
  {
    question: 'Do I have to pay separately for each category?',
    answer: 'Yes. Each selected main category has a separate registration fee.',
  },
  {
    question: 'Can I select multiple subcategories?',
    answer: 'Yes. You can select multiple subcategories within your chosen main categories without an additional subcategory fee.',
  },
  {
    question: 'How do I register?',
    answer: 'Click Register Now, select your preferred categories and continue to the appropriate registration form.',
  },
  {
    question: 'Do I need to create an account?',
    answer: 'No. Registration is handled directly through the registration workflow.',
  },
  {
    question: 'How long is each Sprint?',
    answer:
      'Each category receives 15 competition days per Sprint, with two break days between consecutive Sprints within that category.',
  },
  {
    question: 'When does Coding start?',
    answer: 'Coding starts 10 days after Marketing and Sales in each Sprint.',
  },
  {
    question: 'How can I win rewards?',
    answer: 'Rewards are based on competition performance and the official winner selection criteria.',
  },
  {
    question: 'Is everyone guaranteed a reward?',
    answer: 'No. Rewards are performance-based and registration does not guarantee a reward.',
  },
  {
    question: 'How can I receive ₹50 cashback?',
    answer:
      'Bring one genuine paying client through CyphrWeb. Cashback is provided after the client and payment are verified according to the official rules.',
  },
  {
    question: 'Are interview opportunities only for Coding participants?',
    answer:
      'No. Eligible top performers across Coding, Marketing and Sales may be shortlisted for relevant interview opportunities.',
  },
  {
    question: 'Where can I receive official updates?',
    answer: 'Follow @cyphrweb on Instagram and join the official WhatsApp community.',
  },
];

export const NAV_LINKS = [
  { href: '#top', label: 'Home' },
  { href: '#categories', label: 'Categories' },
  { href: '#rewards', label: 'Rewards' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#opportunities', label: 'Opportunities' },
  { href: '#faq', label: 'FAQ' },
];
