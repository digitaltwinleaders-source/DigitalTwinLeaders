export interface MembershipFaq {
  question: string;
  answer: string;
  answerLink?: {
    label: string;
    route: string;
    suffix: string;
  };
}

export interface MemberQuote {
  text: string;
  name: string;
  role: string;
}

export const MEMBER_QUOTES: MemberQuote[] = [
  {
    text: 'Digital Twin Leaders made it easier for me to share my knowledge and learn from peers around the world. Contributing to the community helped me build my reputation and stand out in a competitive field.',
    name: 'Mohamed Omar',
    role: 'GIS Consultant, UAE',
  },
  {
    text: 'I would encourage anyone interested in connecting technology with real operational outcomes to join Digital Twin Leaders.',
    name: 'Islam Khalil',
    role: 'AECO Digital Transformation Advisor, Egypt',
  },
  {
    text: 'A great opportunity to move forward with digital twins, with tools ready to use.',
    name: 'Abdulrahman Ali Showaiter',
    role: 'Director of Cadastral Survey Directorate, Bahrain',
  },
  {
    text: 'To any practitioner considering DTL, I would say: go for it, and bring a real project with you.',
    name: 'Rafaela Tiengo',
    role: 'Co-founder & COO, Portugal',
  },
];

export const MEMBERSHIP_FAQS: MembershipFaq[] = [
  {
    question: 'What does it take to be a member?',
    answer: 'Nothing. You are a Council Member from the moment you join, and everything after that is a privilege rather than a duty.',
  },
  { question: 'Is this an accredited qualification?', answer: 'No. Practitioner Status is DTL\'s own recognition for completing the Planner. It is not accredited by any engineering, BIM or standards body, and we do not present it as one. What you walk away with is the planning package you built, a certificate, a badge on your listing, and a LinkedIn post about your work.' },
  { question: 'How do the seniority levels work?', answer: 'Seniority follows how long you have supported DTL. Each year you renew is a year you have helped keep the community running.' },
  { question: 'Does paying guarantee my article gets published?', answer: 'No. Every submission goes through editorial review and we edit it with you before anything is published. Membership gives you the route in and an editor; the review is what decides.' },
  { question: 'What do I keep if I do not renew?', answer: 'The six Planner outputs and your certificate are yours to keep and use on your projects. The listing and badge are for current members: we can keep your page visible labelled as a former member, or remove it if you ask.' },
  { question: 'Is DTL vendor-neutral?', answer: 'Yes. We keep the same distance from every platform and are tied to none. The method works with any product.' },
  { question: 'How long does the Planner take?', answer: 'Six chapters, about an hour a week, over about six weeks.' },
  { question: 'What do I finish with?', answer: 'Six outputs: the Digital Twin Readiness Checklist, Communication Diagnostic Toolkit, Scope & Value Definition, Stakeholder Alignment Toolkit, Digital Twin 3-Stages Engine, and the Digital Twin Project Canvas that brings them together.' },
  { question: 'How does Team Membership work?', answer: 'It covers three named people, and you can add more at $199 each. After purchase we email you to collect the names.' },
  { question: 'Can I cancel?', answer: 'Any time, through the link in your emails or by emailing community@digitaltwinleaders.com. Your membership runs to the end of the term you paid for. In the first 14 days you can also ask for a refund, when the conditions in our Refund Policy are met.', answerLink: { label: 'Read the Refund Policy', route: '/refund-policy', suffix: '' } },
];

/** Questions shown on the homepage, in this order. Must match a question in MEMBERSHIP_FAQS. */
export const HOME_FAQ_QUESTIONS: string[] = [
  'What does it take to be a member?',
  'Is DTL vendor-neutral?',
  'How long does the Planner take?',
  'Can I cancel?',
];
