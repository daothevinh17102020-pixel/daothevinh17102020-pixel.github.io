import { PROJECT_ORDER, type Locale, type ProjectPath, type ProjectSlug } from '../models/schema.ts';

const sharedAnchors = ['#top', '#main', '#contact'];
const homeAnchors = [...sharedAnchors, '#projects', '#experience', '#skills', '#education'];
const projectAnchors = [...sharedAnchors, '#context', '#contribution', '#evidence'];

export function getHomePath(locale: Locale) {
  return locale === 'vi' ? '/vi/' : '/';
}

export function getProjectPath<L extends Locale, S extends ProjectSlug>(locale: L, slug: S): ProjectPath<L, S>;
export function getProjectPath(locale: Locale, slug: ProjectSlug) {
  return `${getHomePath(locale)}projects/${slug}/`;
}

// locale is the current document language. Only carry anchors shared by both pages.
export function getAlternatePath(
  locale: Locale,
  pathname: string,
  hash = '',
  hasWalkthrough = false,
) {
  const alternate = locale === 'vi' ? 'en' : 'vi';
  const home = getHomePath(locale);
  if (pathname === home + '404.html' || pathname === home + '404/') {
    return getHomePath(alternate) + '404.html';
  }

  const path = pathname.endsWith('/') ? pathname : pathname + '/';
  const slug = PROJECT_ORDER.find(id => path === getProjectPath(locale, id));
  if (slug) {
    const video = slug === 'grit-ai' && hasWalkthrough && hash === '#walkthrough';
    return getProjectPath(alternate, slug) + (video || projectAnchors.includes(hash) ? hash : '');
  }

  return getHomePath(alternate) + (path === home && homeAnchors.includes(hash) ? hash : '');
}

export function getProjectOrder() {
  return PROJECT_ORDER;
}

export function getNextProjectHref(locale: Locale, slug: ProjectSlug) {
  const next = PROJECT_ORDER[PROJECT_ORDER.indexOf(slug) + 1];
  return next ? getProjectPath(locale, next) : getHomePath(locale) + '#projects';
}
