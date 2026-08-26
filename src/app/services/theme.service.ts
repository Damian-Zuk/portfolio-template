import { DOCUMENT, Injectable, PLATFORM_ID, Signal, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'dark' | 'light';

export const DEFAULT_THEME: Theme = 'dark';

/** Keep in sync with the pre-paint script in index.html. */
const STORAGE_KEY = 'preferred-theme';

function isTheme(value: string | null): value is Theme {
  return value === 'dark' || value === 'light';
}

function readStoredTheme(): Theme | undefined {
  try {
    if (typeof localStorage === 'undefined') {
      return undefined;
    }

    const stored = localStorage.getItem(STORAGE_KEY);

    return isTheme(stored) ? stored : undefined;
  } catch {
    return undefined;
  }
}

function readSystemTheme(): Theme | undefined {
  if (typeof matchMedia === 'undefined') {
    return undefined;
  }

  if (matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }

  if (matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }

  return undefined;
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  // An explicit choice wins; otherwise follow the OS setting, and fall back to
  // the default where neither is available (SSR/prerender).
  private readonly theme = signal<Theme>(readStoredTheme() ?? readSystemTheme() ?? DEFAULT_THEME);

  readonly current: Signal<Theme> = this.theme.asReadonly();

  constructor() {
    // index.html already applied the stored theme before first paint; this keeps
    // the DOM correct after a client-side bootstrap without one.
    this.apply(this.theme());
  }

  toggle(): void {
    this.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this.theme.set(theme);
    this.apply(theme);
    this.store(theme);
  }

  private apply(theme: Theme): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Toggling named classes rather than replacing className wholesale: other
    // libraries put their own classes on <body> (GLightbox adds `glightbox-open`
    // and `gscrollbar-fixer`) and wiping them breaks their scroll locking.
    const classes = this.document.body.classList;

    classes.toggle('dark-theme', theme === 'dark');
    classes.toggle('light-theme', theme === 'light');
  }

  private store(theme: Theme): void {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage unavailable (private mode, blocked cookies) — the choice just
      // won't survive a reload.
    }
  }
}
