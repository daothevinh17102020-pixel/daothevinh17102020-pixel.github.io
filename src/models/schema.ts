export type Locale = 'en' | 'vi';
export type YearMonth = `${number}-${number}`;
export const PROJECT_ORDER = ['mobile-customer-app', 'mobile-field-system', 'grit-ai'] as const;
export type ProjectSlug = typeof PROJECT_ORDER[number];
export type BankSlug = Exclude<ProjectSlug, 'grit-ai'>;

// CV1/CV2 only. Literal values are fixed, String marks editorial text.
// [String] is a non-empty list. All other tuples have fixed positions.
const training = { name: String, period: String, highlights: [String] } as const;
const cvProject = { description: String, responsibilities: [String] } as const;
const toolGroup = { title: String, items: [String] } as const;

export const PUBLIC_CV_RULES = {
  header: {
    name: 'Dao The Vinh',
    role: 'Business Analyst',
    email: 'daothevinh17102020@gmail.com',
    linkedinUrl: 'https://www.linkedin.com/in/thevinhdao27/',
    githubUrl: 'https://github.com/daothevinh17102020-pixel',
    githubLabel: 'GitHub',
  },
  summary: String,
  workExperience: [{
    company: 'SmartSotek Company Limited',
    role: 'IT Business Analyst',
    startMonth: '2025-08',
    endMonth: '2026-03',
    teamSize: 5,
    tools: [String],
    period: '08/2025 – 03/2026',
    projects: [
      { ...cvProject, title: 'Mobile Customer App' },
      { ...cvProject, title: 'Mobile Field System' },
    ],
  }],
  technologiesAndTools: [
    { ...toolGroup, title: 'Business Analysis' },
    { ...toolGroup, title: 'Harness Engineering' },
    { ...toolGroup, title: 'Data Analysis' },
    { ...toolGroup, title: 'Tools' },
  ],
  education: {
    university: {
      name: String, major: String, period: String, gpa: String, scholarship: String,
      coursework: [String], highlights: [String],
    },
    training: [training, { ...training, program: String }],
  },
  activities: [{ ...training, role: String }, training],
  certifications: ['MOS 2019', 'Business Analyst Foundation'],
} as const;

type CvFields<T> = T extends StringConstructor ? string
  : T extends readonly [StringConstructor] ? readonly [string, ...string[]]
  : T extends object ? { [K in keyof T]: CvFields<T[K]> }
  : T;

export type PublicCvData = CvFields<typeof PUBLIC_CV_RULES>;

export interface GritCue {
  session: '01' | '02' | '3.1' | '3.2' | '3.3' | '3.4' | '04' | '05';
  start: string;
  end: string;
  viText: string;
  enText: string;
}

export type TranscriptSession =
  | { session: '01' | '02' | '3.1–3.4' | '04' | '05'; paragraphs: readonly [string, ...string[]] }
  | { session: '06'; paragraphs: readonly []; note: string };

export interface GritVttSource {
  sourceReference: string;
  videoSha256: string;
  cues: readonly GritCue[] & { readonly length: 17 };
  transcript: Record<Locale, readonly TranscriptSession[]>;
}

export interface PersonFacts {
  name: 'Dao The Vinh';
  role: 'Business Analyst';
  topics: 'Digital Banking · AI · Data';
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  githubLabel: 'GitHub';
}

export interface ExperienceFacts {
  id: 'smartsotek';
  company: 'SmartSotek Company Limited';
  role: 'IT Business Analyst';
  startMonth: '2025-08';
  endMonth: '2026-03';
  teamSize: 5;
  tools: readonly string[];
  projectIds: readonly ['mobile-customer-app', 'mobile-field-system'];
}

type EmployerProject<S extends BankSlug, N extends 1 | 2> = {
  id: S;
  slug: S;
  type: 'employer';
  employerId: ExperienceFacts['id'];
  order: N;
  startMonth?: never;
  endMonth?: never;
  ongoing?: never;
};

export type ProjectFacts =
  | EmployerProject<'mobile-customer-app', 1>
  | EmployerProject<'mobile-field-system', 2>
  | {
      id: 'grit-ai';
      slug: 'grit-ai';
      type: 'personal';
      employerId: null;
      startMonth: '2026-09';
      endMonth?: never;
      ongoing: true;
      role: 'Business Analyst & Product Owner';
      order: 3;
    };

// Separate from A1 copy. A caption or walkthrough does not grant publication rights.
export interface Evidence {
  kind: 'diagram' | 'decision-matrix' | 'video';
  label: string;
  alt: string;
  approval: 'pending' | 'preview' | 'public';
}

type FourLabels = readonly [string, string, string, string];
type CustomerDiagram = { center: string; branches: FourLabels };
type FieldDiagram = { teams: readonly [string, string, string]; scopes: FourLabels };

export type ProjectCard<S extends ProjectSlug> = {
  title: string;
  summary: string;
  ctaLabel: string;
} & (S extends 'grit-ai'
  ? { typeLabel: string; question: string }
  : { badge: string; question?: never });

type SectionText = { title: string; paragraphs: readonly [string, ...string[]] };
type Context = SectionText & { id: 'context' };
type Contribution = SectionText & {
  id: 'contribution';
  deliverablesTitle: string;
  deliverables: readonly string[];
};
type EvidenceSection = SectionText & { id: 'evidence'; limitsLabel: string; limits: string };
type WalkthroughSection = { id: 'walkthrough'; title: string };
export type ProjectSection = Context | Contribution | EvidenceSection | WalkthroughSection;

interface PageBase {
  metaTitle: string;
  metaDescription: string;
  backToProjects: string;
  tocLabel: string;
  tocToggleLabel: string;
  header: {
    typeBadge: string;
    title: string;
    subtitle: string;
    facts: readonly { label: string; value: string }[];
  };
  nextProject: { label: string; title: string; href: string };
  contactCtaLabel: string;
}

type BankPage<T> = PageBase & {
  sections: readonly [Context, Contribution, EvidenceSection];
  diagram: T & { caption: string; alt: string };
};

type DecisionRow<ID extends 'A' | 'B' | 'C' | 'D'> = {
  id: ID;
  condition: string;
  record: string;
  photos: string;
};

export interface GritPage extends PageBase {
  sections: readonly [Context, WalkthroughSection, Contribution, EvidenceSection];
  walkthrough: {
    title: string;
    caption: string;
    limits: string;
    subtitlesLabel: string;
    subtitleLabels: Record<Locale, string>;
    sessionLabel: string;
    transcriptToggleLabel: string;
    playbackError: string;
    retryLabel: string;
    decisionPrompt: string;
    decisionHref: '#evidence';
  };
  decisionMatrix: {
    title: string;
    columns: { id: string; condition: string; record: string; photos: string };
    priorityNote: string;
    rows: readonly [DecisionRow<'A'>, DecisionRow<'B'>, DecisionRow<'C'>, DecisionRow<'D'>];
    closing: string;
  };
  acceptanceExample: {
    rowId: 'B';
    labels: Record<'given' | 'when' | 'then', string>;
    title: string;
    given: string;
    when: string;
    then: string;
    note: string;
  };
}

export interface ProjectPages {
  'mobile-customer-app': BankPage<CustomerDiagram & { mobileListHeading: string }>;
  'mobile-field-system': BankPage<FieldDiagram & { teamsHeading: string; scopesHeading: string }>;
  'grit-ai': GritPage;
}

type HomeSection<N extends string> = { number: N; title: string };
export type ProjectPath<L extends Locale, S extends ProjectSlug> =
  `${L extends 'vi' ? '/vi/' : '/'}projects/${S}/`;
type LabeledLink<H extends string> = { label: string; href: H };
type EducationItem = { name: string; period: string; description: string };
type Skill<H extends string> = {
  title: string;
  description: string;
  evidenceLinkLabel: string;
  evidenceHref: H;
  toolsLine: string;
};

export interface LocalizedSiteContent<L extends Locale = Locale> {
  meta: {
    lang: L;
    localeLabel: string;
    siteName: string;
    homeTitle: string;
    homeDescription: string;
    ogTitle: string;
    ogSubtitle: string;
    ogTopics: string;
  };
  skipLink: string;
  brand: string;
  nav: {
    ariaLabel: string;
    menuOpen: string;
    menuClose: string;
    items: Record<'projects' | 'experience' | 'skills' | 'education' | 'contact', string>;
  };
  langSwitch: { ariaLabel: string; en: string; vi: string };
  hero: {
    role: PersonFacts['role'];
    name: PersonFacts['name'];
    topics: PersonFacts['topics'];
    intro: string;
    portraitAlt: string;
    portraitFallback: 'DTV';
    portraitFallbackAriaHidden: true;
    primaryCta: string;
    secondaryCta: string;
    secondaryCtaMeta: string;
  };
  projectsSection: HomeSection<'01'> & {
    lead: string;
    viewCaseStudy: string;
    readMoreAriaPrefix: string;
    items: { [S in ProjectSlug]: ProjectCard<S> };
  };
  experienceSection: HomeSection<'02'> & {
    company: string;
    role: string;
    period: string;
    teamLabel: string;
    summary: string;
    noteSingleRole: string;
    projectLinks: readonly [
      LabeledLink<ProjectPath<L, 'mobile-customer-app'>>,
      LabeledLink<ProjectPath<L, 'mobile-field-system'>>,
    ];
  };
  skillsSection: HomeSection<'03'> & {
    toolsLabel: string;
    pillars: readonly [
      Skill<'#projects'>,
      Skill<`${ProjectPath<L, 'grit-ai'>}#contribution`>,
      Skill<`${ProjectPath<L, 'mobile-customer-app'>}#contribution`>,
    ];
  };
  educationSection: HomeSection<'04'> & {
    university: {
      name: string;
      major: string;
      period: string;
      gpa: string;
      scholarship: string;
      courseworkLabel: string;
      coursework: readonly string[];
    };
    trainingLabel: string;
    training: readonly [EducationItem, EducationItem & { program: string }];
    certificationsLabel: string;
    certifications: readonly [string, string];
    activitiesSummary: string;
    activities: readonly [EducationItem & { role: string }, EducationItem];
  };
  contactSection: HomeSection<'05'> & {
    lead: string;
    emailLabel: string;
    copyButton: string;
    copyingLabel: string;
    copiedLabel: string;
    copyErrorFallback: string;
    linkedinLabel: string;
    githubLabel: string;
    cvLinkLabel: string;
    backToTop: string;
  };
  footer: { line: string; copyright: string };
  projectPages: ProjectPages;
  notFound: {
    metaTitle: string;
    metaDescription: string;
    code: '404';
    title: string;
    message: string;
    homeCta: string;
    projectsCta: string;
  };
}

export interface EditorialPack {
  person: PersonFacts;
  experience: readonly [ExperienceFacts];
  projects: readonly [
    Extract<ProjectFacts, { order: 1 }>,
    Extract<ProjectFacts, { order: 2 }>,
    Extract<ProjectFacts, { order: 3 }>,
  ];
  locales: { [L in Locale]: LocalizedSiteContent<L> };
}
