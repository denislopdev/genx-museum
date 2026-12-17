/**
 * Translation-ready i18n scaffold.
 * English is the default; keys are stable for future locales.
 */
export type Locale = 'en';

const strings = {
  en: {
    'site.title': 'GEN X — WE REMEMBER',
    'site.subtitle': 'Museum of Our Childhood',
    'site.tagline': 'Before Wi-Fi. Before Smartphones. We Remember.',
    'nav.explore': 'Explore',
    'nav.timeline': 'Time Machine',
    'nav.memories': 'My Memories',
    'nav.quiz': 'Remember',
    'nav.rooms': 'Rooms',
    'nav.about': 'About',
    'action.hadThis': 'I Had This!',
    'action.save': 'Save',
    'action.share': 'Share',
    'action.search': 'Search memories…',
    'footer.createdBy': 'Created by Denis Lop',
    'footer.privacy': 'Privacy',
    'footer.credits': 'Credits & Licenses',
    'quiz.disclaimer': 'This is a personal nostalgia reflection, not a scientific assessment.',
  },
} as const;

export type MessageKey = keyof typeof strings.en;

export function t(key: MessageKey, locale: Locale = 'en'): string {
  return strings[locale][key] ?? strings.en[key] ?? key;
}

export const defaultLocale: Locale = 'en';
