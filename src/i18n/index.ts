import type { Language } from '../types/medical';
import { en, type Translations } from './en';
import { hi } from './hi';

const DICTIONARIES: Record<Language, Translations> = {
  en,
  hi,
};

/**
 * Returns the translation dictionary for the selected language.
 * @param language Selected language.
 * @returns Its translation dictionary.
 */
export function getTranslations(language: Language): Translations {
  return DICTIONARIES[language];
}
