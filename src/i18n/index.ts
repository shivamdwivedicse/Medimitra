import type { Language } from '../types/medical';
import { en, type Translations } from './en';
import { hi } from './hi';

const DICTIONARIES: Record<Language, Translations> = {
  en,
  hi,
};

/**
 * Returns the translation dictionary for the selected language.
 */
export function getTranslations(language: Language): Translations {
  return DICTIONARIES[language];
}
