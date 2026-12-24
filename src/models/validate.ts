import {
  PROJECT_ORDER, PUBLIC_CV_RULES, type EditorialPack, type Locale, type PublicCvData,
} from './schema.ts';
import { getNextProjectHref, getProjectPath } from '../i18n/routes.ts';

// Node 24 can load this module directly. Keep errors free of payload values.
type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function fail(path: string, reason: string): never {
  throw new Error('[' + path + '] ' + reason);
}

function isBlank(value: string): boolean {
  return !value.replace(/[\s\p{Cf}]/gu, '');
}

export function validateProjectOrdering(projects: unknown): void {
  if (!Array.isArray(projects) || projects.length !== PROJECT_ORDER.length) {
    fail('projects', 'Expected exactly three projects');
  }
  PROJECT_ORDER.forEach((slug, index) => {
    const project = projects[index];
    if (!isObject(project) || project.slug !== slug || project.id !== slug || project.order !== index + 1) {
      fail('projects[' + index + ']', 'Expected matching id, slug and order for ' + slug);
    }
  });
}

export function validateExperienceBinding(experiences: unknown, projects: unknown): void {
  validateProjectOrdering(projects);
  if (!Array.isArray(experiences) || experiences.length !== 1 || !isObject(experiences[0])) {
    fail('experience', 'Expected one SmartSotek position');
  }
  const job = experiences[0];
  if (job.id !== 'smartsotek' || job.company !== 'SmartSotek Company Limited'
    || job.role !== 'IT Business Analyst' || job.teamSize !== 5
    || job.startMonth !== '2025-08' || job.endMonth !== '2026-03') {
    fail('experience[0]', 'Position does not match C03');
  }
  if (!Array.isArray(job.projectIds) || job.projectIds.length !== 2
    || job.projectIds[0] !== PROJECT_ORDER[0] || job.projectIds[1] !== PROJECT_ORDER[1]) {
    fail('experience[0].projectIds', 'Expected both bank projects only');
  }
  if (!Array.isArray(projects)) fail('projects', 'Expected a list');
  for (const project of projects) {
    if (project.slug === 'grit-ai') {
      if (project.type !== 'personal' || project.employerId !== null
        || project.startMonth !== '2026-09' || project.ongoing !== true || 'endMonth' in project
        || project.role !== 'Business Analyst & Product Owner') {
        fail('projects.grit-ai', 'Personal project does not match G01');
      }
    } else if (project.type !== 'employer' || project.employerId !== job.id
      || 'startMonth' in project || 'endMonth' in project || 'ongoing' in project) {
      fail('projects.' + project.slug, 'Bank projects inherit their employment period from C03');
    }
  }
}

export function validateLocaleParity(en: unknown, vi: unknown, path = 'locale'): void {
  if (Array.isArray(en) || Array.isArray(vi)) {
    if (!Array.isArray(en) || !Array.isArray(vi)) fail(path, 'Expected arrays in both locales');
    if (!en.length || en.length !== vi.length) fail(path, 'Empty array or unequal lengths');
    for (let i = 0; i < en.length; i++) {
      validateLocaleParity(en[i], vi[i], path + '[' + i + ']');
    }
    return;
  }

  if (isObject(en) && isObject(vi)) {
    const keys = new Set([...Object.keys(en), ...Object.keys(vi)]);
    if (!keys.size) fail(path, 'Empty object');
    for (const key of keys) {
      const child = path + '.' + key;
      if (isBlank(key)) fail(path, 'Empty key');
      if (!Object.hasOwn(en, key)) fail(child, 'Missing EN key');
      if (!Object.hasOwn(vi, key)) fail(child, 'Missing VI key');
      validateLocaleParity(en[key], vi[key], child);
    }
    return;
  }

  if (typeof en === 'string' && typeof vi === 'string') {
    if (isBlank(en) || isBlank(vi)) fail(path, 'Empty translation');
    return;
  }
  if (typeof en === 'boolean' && typeof vi === 'boolean') return;
  if (Number.isFinite(en) && Number.isFinite(vi)) return;
  fail(path, 'Missing value or incompatible types');
}

function normalize(text: string): string {
  return text.normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu, '').toLowerCase().replace(/đ/g, 'd');
}

const forbidden: [string, RegExp][] = [
  // Exclude decimal fractions and standalone zeros in PDF and SVG coordinates.
  ['phone', /(?:\+84|(?<!\d)(?<!\d\.)0(?=[1-9]))(?:[\s().-]*\d){9,10}\b/],
  ['birth date', /\b(?:dob|date\s+of\s+birth|ngay\s+sinh)\s*[:\-]?\s*\d{1,4}[\s./-]\d{1,2}[\s./-]\d{2,4}\b/],
  ['address', /\b(?:home\s+address|dia\s+chi\s+nha|street\s+address)\s*[:\-]/],
  ['project typo', /girt\.ai/],
  ['local path', /[a-z]:\\|\b[a-z]:\//],
  ['font', /plus\s*jakarta\s*sans/],
];

export function scanForbiddenPatterns(payload: unknown, context = 'content'): void {
  function inspect(text: string) {
    const normalized = normalize(text);
    for (const [reason, pattern] of forbidden) {
      if (pattern.test(normalized)) fail(context, 'Forbidden ' + reason);
    }
  }
  function visit(value: unknown) {
    if (typeof value === 'string' || typeof value === 'number') inspect(String(value));
    else if (Array.isArray(value)) value.forEach(visit);
    else if (isObject(value)) {
      for (const [key, child] of Object.entries(value)) {
        inspect(key);
        visit(child);
      }
    }
  }
  visit(payload);
}

const productOwner = /product[\s_-]*owner/i;

export function validateProductOwnerScope(editorialPack: unknown): void {
  function visit(value: unknown, path: string[], allowed = false): void {
    if (typeof value === 'string' && !allowed && productOwner.test(normalize(value))) {
      fail(path.join('.') || 'editorialPack', 'Product Owner outside GRIT.AI');
    }
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        const personal = path.length === 1 && path[0] === 'projects' && isObject(item)
          && item.id === 'grit-ai' && item.slug === 'grit-ai'
          && item.type === 'personal' && item.employerId === null;
        visit(item, [...path, String(index)], allowed || personal);
      });
    } else if (isObject(value)) {
      for (const [key, child] of Object.entries(value)) {
        if (!allowed && productOwner.test(normalize(key))) fail(path.join('.'), 'Unexpected role key');
        const gritCopy = key === 'grit-ai' && path[0] === 'locales'
          && (path[1] === 'en' || path[1] === 'vi')
          && ((path.length === 3 && path[2] === 'projectPages')
            || (path.length === 4 && path[2] === 'projectsSection' && path[3] === 'items'));
        visit(child, [...path, key], allowed || gritCopy);
      }
    }
  }
  visit(editorialPack, []);
}

// Only use trusted rule keys in diagnostics. Editorial arrays are exact tuples
// unless marked textList. The public CV uses its own [String] list convention.
const textList: [StringConstructor] = [String];

function checkFields(value: unknown, rule: unknown, path: string, cv = false): void {
  if (rule === String) {
    if (typeof value !== 'string' || isBlank(value) || value.trim() === '∅') fail(path, 'Expected non-empty text');
    if (!cv) return;
    const text = normalize(value);
    if (/grit|absensi/.test(text) || productOwner.test(text)) fail(path, 'Out of CV scope');
    if (/(?:https?:|www\.|mailto:|tel:|@)/.test(text)) fail(path, 'Unexpected contact or link');
    return;
  }
  if (Array.isArray(rule)) {
    const freeLength = rule === textList || (cv && rule.length === 1 && rule[0] === String);
    if (!Array.isArray(value) || !value.length || (!freeLength && value.length !== rule.length)
      || Object.keys(value).length !== value.length) fail(path, 'Invalid list');
    for (let i = 0; i < value.length; i++) {
      checkFields(value[i], freeLength ? String : rule[i], path + '[' + i + ']', cv);
    }
    return;
  }
  if (isObject(rule)) {
    if (!isObject(value)) fail(path, 'Expected object');
    if (Object.keys(value).some(key => !Object.hasOwn(rule, key))) fail(path, 'Unknown key');
    for (const [key, childRule] of Object.entries(rule)) {
      if (!Object.hasOwn(value, key)) fail(path + '.' + key, 'Missing key');
      checkFields(value[key], childRule, path + '.' + key, cv);
    }
    return;
  }
  if (value !== rule) fail(path, 'Does not match the approved value');
}

export function validatePublicCvAllowlist(cv: unknown): asserts cv is PublicCvData {
  scanForbiddenPatterns(cv, 'CV');
  checkFields(cv, PUBLIC_CV_RULES, 'CV', true);
}

// Keep the build-time JSON guard exhaustive as the TypeScript contract evolves.
type Rules<T> = T extends string ? (string extends T ? string | StringConstructor : T)
  : T extends object ? { [K in keyof T]: Rules<T[K]> } : T;

const [customer, field, grit] = PROJECT_ORDER;
const identity = { name: 'Dao The Vinh', role: 'Business Analyst', topics: 'Digital Banking · AI · Data' } as const;
const four = [String, String, String, String] as const;
const customerDiagram = { center: String, branches: four };
const fieldDiagram = { teams: [String, String, String], scopes: four } as const;
const card = { title: String, summary: String, ctaLabel: String };
const fact = { label: String, value: String };
const header = { typeBadge: String, subtitle: String };
const page = {
  metaTitle: String, metaDescription: String, backToProjects: String,
  tocLabel: String, tocToggleLabel: String, contactCtaLabel: String,
};
const context = { id: 'context', title: String, paragraphs: [String, String] } as const;
const contribution = {
  id: 'contribution', title: String, deliverablesTitle: String, deliverables: [String, String],
} as const;
const evidence = {
  id: 'evidence', title: String, paragraphs: [String], limitsLabel: String, limits: String,
} as const;
const decision = { condition: String, record: String, photos: String };
const skill = { description: String, toolsLine: String, evidenceLinkLabel: String };
const education = { name: String, period: String, description: String };

// PORT-002-04-C01 §4. The destination must explain the claim in its first paragraph.
const proof = {
  vi: {
    banking: 'Hai dự án tại SmartSotek tập trung vào đăng ký vay và xác minh tại hiện trường, còn GRIT.AI là dự án cá nhân của tôi.',
    ai: 'Trong GRIT.AI, tôi viết đặc tả và điều phối các công cụ lập trình AI.',
    data: 'Ở phần đăng ký vay, tôi hỗ trợ Senior BA phân tích lược đồ cơ sở dữ liệu và lập sơ đồ thực thể – liên kết (ERD).',
  },
  en: {
    banking: 'My two projects at SmartSotek covered loan applications and field verification, while GRIT.AI is my personal project.',
    ai: 'On GRIT.AI, I wrote specifications and coordinated AI coding tools.',
    data: 'For loan applications, I assisted senior BAs with database schema analysis and entity relationship diagrams (ERDs).',
  },
};

function localeRules<L extends Locale>(lang: L) {
  const next = (slug: typeof PROJECT_ORDER[number]) =>
    ({ label: String, title: String, href: getNextProjectHref(lang, slug) });
  const customerPath = getProjectPath(lang, customer);
  const bankHeader = { ...header, facts: [fact, fact, fact, fact] };
  const { banking, ai, data } = proof[lang];
  return {
    meta: {
      lang, localeLabel: String, siteName: String, homeTitle: String, homeDescription: String,
      ogTitle: String, ogSubtitle: String, ogTopics: String,
    },
    skipLink: String, brand: String,
    nav: {
      ariaLabel: String, menuOpen: String, menuClose: String,
      items: { projects: String, experience: String, skills: String, education: String, contact: String },
    },
    langSwitch: { ariaLabel: String, en: String, vi: String },
    hero: {
      ...identity, intro: String, portraitAlt: String, portraitFallback: 'DTV', portraitFallbackAriaHidden: true,
      primaryCta: String, secondaryCta: String, secondaryCtaMeta: String,
    },
    projectsSection: {
      number: '01', title: String, lead: banking, viewCaseStudy: String, readMoreAriaPrefix: String,
      items: {
        [customer]: { ...card, badge: String },
        [field]: { ...card, badge: String },
        [grit]: { ...card, typeLabel: String, question: String },
      },
    },
    experienceSection: {
      number: '02', title: String, company: 'SmartSotek Company Limited', role: 'IT Business Analyst',
      period: String, teamLabel: String, summary: String, noteSingleRole: String,
      projectLinks: [{ label: String, href: customerPath }, { label: String, href: getProjectPath(lang, field) }],
    },
    skillsSection: {
      number: '03', title: String, toolsLabel: String,
      pillars: [
        { ...skill, title: 'Digital Banking', evidenceHref: '#projects' },
        { ...skill, title: 'AI', evidenceHref: `${getProjectPath(lang, grit)}#contribution` },
        { ...skill, title: 'Data', evidenceHref: `${customerPath}#contribution` },
      ],
    },
    educationSection: {
      number: '04', title: String,
      university: {
        name: String, major: String, period: String, gpa: String, scholarship: String,
        courseworkLabel: String, coursework: textList,
      },
      trainingLabel: String, training: [education, { ...education, program: String }],
      certificationsLabel: String, certifications: [String, String], activitiesSummary: String,
      activities: [{ ...education, role: String }, education],
    },
    contactSection: {
      number: '05', title: String, lead: String, emailLabel: String, copyButton: String, copyingLabel: String,
      copiedLabel: String, copyErrorFallback: String, linkedinLabel: String, githubLabel: String,
      cvLinkLabel: String, backToTop: String,
    },
    footer: { line: String, copyright: String },
    notFound: {
      metaTitle: String, metaDescription: String, code: '404', title: String,
      message: String, homeCta: String, projectsCta: String,
    },
    projectPages: {
      [customer]: {
        ...page, header: { ...bankHeader, title: PUBLIC_CV_RULES.workExperience[0].projects[0].title },
        nextProject: next(customer),
        sections: [context, { ...contribution, paragraphs: [data, String] }, evidence],
        diagram: { ...customerDiagram, caption: String, alt: String, mobileListHeading: String },
      },
      [field]: {
        ...page, header: { ...bankHeader, title: PUBLIC_CV_RULES.workExperience[0].projects[1].title },
        nextProject: next(field),
        sections: [context, { ...contribution, paragraphs: [String] }, evidence],
        diagram: { ...fieldDiagram, caption: String, alt: String, teamsHeading: String, scopesHeading: String },
      },
      [grit]: {
        ...page, header: { ...header, title: 'GRIT.AI', facts: [fact, fact, fact] }, nextProject: next(grit),
        sections: [
          context, { id: 'walkthrough', title: String },
          { ...contribution, paragraphs: [ai, String] }, evidence,
        ],
        walkthrough: {
          title: String, caption: String, limits: String, subtitlesLabel: String, subtitleLabels: { en: String, vi: String },
          sessionLabel: String, transcriptToggleLabel: String, playbackError: String, retryLabel: String,
          decisionPrompt: String, decisionHref: '#evidence',
        },
        decisionMatrix: {
          title: String, columns: { id: String, condition: String, record: String, photos: String },
          priorityNote: String, closing: String,
          rows: [{ id: 'A', ...decision }, { id: 'B', ...decision }, { id: 'C', ...decision }, { id: 'D', ...decision }],
        },
        acceptanceExample: {
          rowId: 'B', title: String, labels: { given: String, when: String, then: String },
          given: String, when: String, then: String, note: String,
        },
      },
    },
  } as const;
}

const editorialRules = {
  person: { ...PUBLIC_CV_RULES.header, ...identity },
  experience: [{
    id: 'smartsotek', company: 'SmartSotek Company Limited', role: 'IT Business Analyst',
    startMonth: '2025-08', endMonth: '2026-03', teamSize: 5, tools: textList, projectIds: [customer, field],
  }],
  projects: [
    { id: customer, slug: customer, order: 1, type: 'employer', employerId: 'smartsotek' },
    { id: field, slug: field, order: 2, type: 'employer', employerId: 'smartsotek' },
    {
      id: grit, slug: grit, order: 3, type: 'personal', employerId: null,
      startMonth: '2026-09', ongoing: true, role: 'Business Analyst & Product Owner',
    },
  ],
  locales: { en: localeRules('en'), vi: localeRules('vi') },
} as const satisfies Rules<EditorialPack>;

function checkEditorialShape(pack: unknown): asserts pack is EditorialPack {
  checkFields(pack, editorialRules, 'editorial');
}

export function validateEditorialPack(pack: unknown): asserts pack is EditorialPack {
  scanForbiddenPatterns(pack, 'editorial');
  checkEditorialShape(pack);
  validateExperienceBinding(pack.experience, pack.projects);
  validateLocaleParity(pack.locales.en, pack.locales.vi);
  validateProductOwnerScope(pack);

  for (const lang of ['en', 'vi'] as const) {
    const { projectsSection, projectPages } = pack.locales[lang];
    for (const slug of PROJECT_ORDER) {
      const article = projectPages[slug];
      if (projectsSection.items[slug].title !== article.header.title) {
        fail(`locales.${lang}.projectPages.${slug}`, 'Card and article titles differ');
      }
    }
    const { sections, decisionMatrix } = projectPages[grit];
    if (normalize(decisionMatrix.title.trim()) === normalize(sections[3].title.trim())) {
      fail(`locales.${lang}.projectPages.${grit}`, 'Matrix caption repeats the evidence heading');
    }
  }
}
