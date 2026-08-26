import { DOCUMENT, Injectable, Signal, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CanActivateFn } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable, defer, distinctUntilChanged, map, of, startWith } from 'rxjs';

/** Languages the app ships translations, profiles and descriptions for. */
export const SUPPORTED_LANGS = ['en', 'pl'] as const;

export type AppLang = (typeof SUPPORTED_LANGS)[number];

export const DEFAULT_LANG: AppLang = 'en';

/**
 * Held in a cookie rather than localStorage: the Vercel edge redirect on `/`
 * has to see this choice before any JavaScript runs, and only cookies reach it.
 * Keep the name in sync with the `has` rule in vercel.json.
 */
const COOKIE_NAME = 'preferred-lang';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isSupportedLang(lang: string | null | undefined): lang is AppLang {
  return !!lang && (SUPPORTED_LANGS as readonly string[]).includes(lang);
}

/**
 * Picks the startup language: URL prefix, then a language the visitor explicitly
 * chose, then their browser preferences.
 *
 * Must stay synchronous — it feeds the `lang` option of `provideTranslateService`,
 * which is what guarantees `getCurrentLang()` is already set by the time the first
 * component runs `ngOnInit`. Deriving it from an HTTP response instead would make
 * early consumers read `undefined` and request `profile.undefined.json`.
 */
export function resolveInitialLang(): AppLang {
  // Node exposes a `navigator` too, and its `language` reports the locale of the
  // machine running the build — prerendered output must not depend on that. On
  // the server `languageGuard` sets the real language per route instead.
  if (typeof document === 'undefined') {
    return DEFAULT_LANG;
  }

  const fromUrl = location.pathname.split('/')[1];
  if (isSupportedLang(fromUrl)) {
    return fromUrl;
  }

  const chosen = readStoredLang();
  if (isSupportedLang(chosen)) {
    return chosen;
  }


  return browserLang() ?? DEFAULT_LANG;
}

/**
 * First supported entry of the visitor's ordered language preferences. Reads the
 * whole `navigator.languages` list, not just `navigator.language` — a browser can
 * run in one language while the visitor prefers another further down the list.
 */
function browserLang(): AppLang | undefined {
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];

  for (const preference of preferences) {
    const lang = preference?.split('-')[0];

    if (isSupportedLang(lang)) {
      return lang;
    }
  }

  return undefined;
}

function readStoredLang(): string | undefined {
  return document.cookie
    .split('; ')
    .find(entry => entry.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);
}

/**
 * Applies the language of the route being entered, and holds the navigation until
 * its translations are in — so no view ever renders against the previous language.
 */
export const languageGuard: CanActivateFn = (route) =>
  inject(LanguageService).activate(route.data['lang']);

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
      startWith(this.translate.getCurrentLang() as AppLang),
      // The first `onLangChange` repeats the language `startWith` already
      // emitted (it fires once the translation file finishes loading).
      distinctUntilChanged()
    )
  );

  /** Signal mirror of {@link lang$}, for templates. */
  readonly current: Signal<AppLang> = toSignal(this.lang$, { requireSync: true });

  constructor() {
    this.lang$.pipe(takeUntilDestroyed()).subscribe((lang) => {
      this.document.documentElement.lang = lang;
    });
  }

  /**
   * Switches to `lang` and completes once its translations are loaded.
   * Used by {@link languageGuard}; a no-op when the language already matches.
   *
   * Deliberately does not persist anything: following a link into a language —
   * a shared URL, or a legacy address that always redirects to the default one —
   * must not silently overwrite what the visitor prefers. Only {@link remember}
   * does that, and only the language switcher calls it.
   */
  activate(lang: AppLang): Observable<boolean> {
    if (lang === this.current()) {
      return of(true);
    }

    return this.translate.use(lang).pipe(map(() => true));
  }

  /** Records an explicit choice, so `/` honours it on the next visit. */
  remember(lang: AppLang): void {
    const secure = this.document.location.protocol === 'https:' ? '; Secure' : '';

    this.document.cookie =
      `${COOKIE_NAME}=${lang}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  }

  /** Absolute in-app link for the active language: `link('projects')` → `/pl/projects`. */
  link(...segments: string[]): unknown[] {
    return ['/', this.current(), ...segments];
  }

}
