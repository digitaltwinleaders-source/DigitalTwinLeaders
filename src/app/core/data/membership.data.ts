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
    question: 'What do I have to do as a member?',
    answer: 'Nothing. Membership is privileges, not duties. You can publish your articles, request a written interview, apply to speak, follow the Planner path for digital twin projects, and earn a certificate of completion.',
  },
  {
    question: 'I don\'t lead digital twin projects. Is this for me?',
    answer: 'Yes. DTL is for people who work on digital twins in any role, including those moving in from BIM, GIS, IoT and engineering. You do not need to have led a project. What counts is the work you have contributed to and what you learned from it.',
  },
  { question: 'Is this an accredited qualification?', answer: 'No. Practitioner Status is DTL\'s own recognition for completing the Planner. It is not accredited by any engineering, BIM or standards body, and we do not present it as one. What you walk away with is the planning package you built, a certificate, a badge on your listing, and a LinkedIn post about your work.' },
  { question: 'Are the seniority levels earned, or just paid for?', answer: 'They follow membership years: Member in year one through Fellow from year four. They are a record of continued practice with DTL, not an assessment of your work, and we say so plainly rather than dressing them up. What shows your work is what you publish here and the Planner outputs you produce.' },
  { question: 'How is DTL different from the Digital Twin Consortium?', answer: 'The Consortium is an organisational membership: companies join, pricing follows company revenue, and the work happens in working groups. DTL is for individual practitioners. You join yourself, you publish under your own name, and you are listed as a person rather than a logo. Plenty of practitioners belong to both.' },
  { question: 'How new is DTL?', answer: 'DTL launched in 2026 as an independent, vendor-neutral community, with members across the Middle East, Africa, Europe, the Americas and Asia-Pacific. Joining at this stage means the founding rate and far more room to be seen; it also means a community that is still growing. The 14-day refund exists so you can judge it from the inside first.' },
  { question: 'Does paying guarantee my article gets published?', answer: 'No. Every submission goes through editorial review and we edit it with you before anything is published. Membership gives you the route in and an editor; the review is what decides.' },
  { question: 'What do I keep if I do not renew?', answer: 'The six Planner outputs and your certificate are yours to keep and use on your projects. The listing and badge are for current members: we can keep your page visible labelled as a former member, or remove it if you ask.' },
  { question: 'Can I publish or speak before finishing the Planner?', answer: 'Yes. Every member can submit articles, request an interview and apply to speak from day one. The Planner is included and earns Practitioner Status when you finish it.' },
  { question: 'Is DTL vendor-neutral?', answer: 'Yes. We keep the same distance from every platform and are tied to none. The method works with any product.' },
  { question: 'How long does the Planner take?', answer: 'Six chapters, about an hour a week, over about six weeks.' },
  { question: 'What do I finish with?', answer: 'Six outputs: the Digital Twin Readiness Checklist, Communication Diagnostic Toolkit, Scope & Value Definition, Stakeholder Alignment Toolkit, Digital Twin 3-Stages Engine, and the Digital Twin Project Canvas that brings them together.' },
  { question: 'How does Team Membership work?', answer: 'It covers three named people, and you can add more at $199 each. After purchase we email you to collect the names.' },
  { question: 'Can I cancel?', answer: 'Any time, through the link in your emails or by emailing community@digitaltwinleaders.com. Your membership runs to the end of the term you paid for.' },
  { question: 'What if it\'s not for me?', answer: 'Full refund within 14 days, no reason needed, as long as the conditions in our Refund Policy are met.', answerLink: { label: 'Read the Refund Policy', route: '/refund-policy', suffix: '' } },
];

/** Questions shown on the homepage, in this order. Must match a question in MEMBERSHIP_FAQS. */
export const HOME_FAQ_QUESTIONS: string[] = [
  'What do I have to do as a member?',
  'I don\'t lead digital twin projects. Is this for me?',
  'Is DTL vendor-neutral?',
  'How long does the Planner take?',
  'What if it\'s not for me?',
];
