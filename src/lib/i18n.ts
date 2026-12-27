/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportedLocale } from '../types/glorio';

const dictionaries: Record<SupportedLocale, Record<string, string>> = {
  'pt-BR': {
    'app.title': 'GLORIO · Autogoverno & Engenharia Comportamental',
    'nav.today': 'Hoje',
    'nav.journey': 'Plano Mestre',
    'nav.hub': 'Comunidade & Hub',
    'nav.learn': 'Aprenda',
    'nav.profile': 'Perfil',
    'common.save': 'Salvar',
    'common.cancel': 'Cancelar',
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.success': 'Sucesso',
  },
  'en-US': {
    'app.title': 'GLORIO · Self-Government & Behavioral Engineering',
    'nav.today': 'Today',
    'nav.journey': 'Master Plan',
    'nav.hub': 'Community & Hub',
    'nav.learn': 'Learn',
    'nav.profile': 'Profile',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
  },
  'es-ES': {
    'app.title': 'GLORIO · Autogobierno & Ingeniería Comportamental',
    'nav.today': 'Hoy',
    'nav.journey': 'Plan Maestro',
    'nav.hub': 'Comunidad & Hub',
    'nav.learn': 'Aprende',
    'nav.profile': 'Perfil',
    'common.save': 'Guardar',
    'common.cancel': 'Cancelar',
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',
  },
};

const STORAGE_KEY = 'glorio_preferred_locale';

export function getStoredLocale(): SupportedLocale {
  if (typeof window === 'undefined') return 'pt-BR';
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as SupportedLocale;
    if (stored && ['pt-BR', 'en-US', 'es-ES'].includes(stored)) {
      return stored;
    }
    const navLang = navigator.language || 'pt-BR';
    if (navLang.startsWith('en')) return 'en-US';
    if (navLang.startsWith('es')) return 'es-ES';
  } catch (e) {}
  return 'pt-BR';
}

export function setStoredLocale(locale: SupportedLocale) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch (e) {}
}

export function t(key: string, locale: SupportedLocale = 'pt-BR', vars?: Record<string, string | number>): string {
  const dict = dictionaries[locale] || dictionaries['pt-BR'];
  let translation = dict[key] || dictionaries['pt-BR'][key] || key;

  if (vars) {
    for (const [vKey, vVal] of Object.entries(vars)) {
      translation = translation.replace(new RegExp(`{{${vKey}}}`, 'g'), String(vVal));
    }
  }

  return translation;
}
