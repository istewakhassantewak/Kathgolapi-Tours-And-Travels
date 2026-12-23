'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getDictionary,
  LANG_COOKIE_NAME,
  normalizeLang,
  type Dictionary,
  type Lang,
} from '@/lib/i18n';

interface LanguageContextValue {
  lang: Lang;
  dict: Dictionary;
  setLang: (next: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function writeLangCookie(lang: Lang) {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 365;
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${LANG_COOKIE_NAME}=${lang}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(normalizeLang(initialLang));

  // Keep state aligned when SSR props refresh
  useEffect(() => {
    const normalized = normalizeLang(initialLang);
    setLangState(normalized);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = normalized;
    }
  }, [initialLang]);

  const setLang = useCallback(
    (next: Lang) => {
      const normalized = normalizeLang(next);
      if (normalized === lang) return;
      setLangState(normalized);
      writeLangCookie(normalized);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = normalized;
      }
      router.refresh();
    },
    [lang, router]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dict: getDictionary(lang),
      setLang,
    }),
    [lang, setLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      dict: getDictionary('en'),
      setLang: () => {},
    };
  }
  return ctx;
}
