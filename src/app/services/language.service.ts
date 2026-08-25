import { DOCUMENT, Injectable, Signal, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { Observable, defer, map, startWith } from 'rxjs';

/** Languages the app ships translations, profiles and descriptions for. */
export const SUPPORTED_LANGS = ['en', 'pl'] as const;

export type AppLang = (typeof SUPPORTED_LANGS)[number];

export const DEFAULT_LANG: AppLang = 'en';

const STORAGE_KEY = 'lang';

export function isSupportedLang(lang: string | null | undefined): lang is AppLang {
  return !!lang && (SUPPORTED_LANGS as readonly string[]).includes(lang);
}

/**
 * Picks the startup language: saved choice, then browser locale, then default.
 *
 * Must stay synchronous — it feeds the `lang` option of `provideTranslateService`,
 * which is what guarantees `getCurrentLang()` is already set by the time the first
 * component runs `ngOnInit`. Deriving it from an HTTP response instead would make
 * early consumers read `undefined` and request `profile.undefined.json`.
 */
export function resolveInitialLang(): AppLang {
  const saved = readStoredLang();
  if (isSupportedLang(saved)) {
    return saved;
  }

  const system = typeof navigator !== 'undefined' ? navigator.language?.split('-')[0] : undefined;

  return isSupportedLang(system) ? system : DEFAULT_LANG;
}

function readStoredLang(): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);

  /** Active language, starting with the one resolved at bootstrap. */
  readonly lang$: Observable<AppLang> = defer(() =>
    this.translate.onLangChange.pipe(
      map((event) => event.lang as AppLang),
      startWith(this.translate.getCurrentLang() as AppLang)
    )
  );

  /** Signal mirror of {@link lang$}, for templates. */
  readonly current: Signal<AppLang> = toSignal(this.lang$, { requireSync: true });

  constructor() {
    this.lang$.pipe(takeUntilDestroyed()).subscribe((lang) => {
      this.document.documentElement.lang = lang;
    });
  }

  use(lang: string): void {
    if (!isSupportedLang(lang) || lang === this.current()) {
      return;
    }

    this.translate.use(lang);
    this.storeLang(lang);
  }

  private storeLang(lang: AppLang): void {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Storage unavailable (private mode, blocked cookies) — the choice just
      // won't survive a reload.
    }
  }
}
