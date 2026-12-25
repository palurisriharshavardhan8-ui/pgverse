import { useTranslation } from 'react-i18next';
import type { LocaleCode } from '@/types/database';

const LANGUAGES: Array<{ code: LocaleCode; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 p-0.5"
    >
      {LANGUAGES.map((lang) => {
        const active = i18n.language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => void i18n.changeLanguage(lang.code)}
            className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-all ${
              active
                ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}
