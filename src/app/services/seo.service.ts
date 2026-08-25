import { DOCUMENT, DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, PRIMARY_OUTLET, Router } from '@angular/router';
import { filter, map, startWith, switchMap } from 'rxjs';

import { DEFAULT_LANG, SUPPORTED_LANGS, isSupportedLang } from './language.service';
import { WebsiteService } from './website.service';

/** Marks the tags this service owns, so the prerendered ones can be replaced. */
const OWNED = 'link[rel="canonical"], link[rel="alternate"][hreflang]';

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly websiteService = inject(WebsiteService);

  /**
   * Keeps `<link rel="canonical">` and the hreflang alternates pointing at the
   * page currently being shown, in every language it exists in.
   */
  start(): void {
    this.websiteService
      .load()
      .pipe(
        switchMap(website =>
          this.router.events.pipe(
            filter(event => event instanceof NavigationEnd),
            // The initial navigation can finish before this runs — during
            // prerendering it always does — so seed from the current URL.
            startWith(null),
            map(() => website.url)
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(origin => this.update(origin));
  }

  private update(origin: string): void {
    if (this.isExcluded()) {
      // A noindex page must not advertise a canonical or hreflang alternates —
      // those tell crawlers to index it, which contradicts the robots tag.
      this.render([]);
      this.meta.updateTag({ name: 'robots', content: 'noindex' });

      return;
    }

    this.meta.removeTag('name="robots"');

    const base = origin.replace(/\/+$/, '');
    const segments =
      this.router.parseUrl(this.router.url).root.children[PRIMARY_OUTLET]?.segments ?? [];
    const [first, ...rest] = segments.map(segment => segment.path);

    // `/` has no language of its own; it canonicalises to the default one.
    const lang = isSupportedLang(first) ? first : null;
    const page = lang ? rest : [];

    const urlFor = (language: string) => [base, language, ...page].join('/');

    this.render([
      { rel: 'canonical', href: urlFor(lang ?? DEFAULT_LANG) },
      ...SUPPORTED_LANGS.map(language => ({
        rel: 'alternate',
        href: urlFor(language),
        hreflang: language,
      })),
      { rel: 'alternate', href: urlFor(DEFAULT_LANG), hreflang: 'x-default' },
    ]);
  }

  /** Reads `data: { noindex: true }` off the route currently being shown. */
  private isExcluded(): boolean {
    let route: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;

    while (route.firstChild) {
      route = route.firstChild;
    }

    return route.data['noindex'] === true;
  }

  private render(links: { rel: string; href: string; hreflang?: string }[]): void {
    const head = this.document.head;

    head.querySelectorAll(OWNED).forEach(link => link.remove());

    for (const { rel, href, hreflang } of links) {
      const link = this.document.createElement('link');

      link.setAttribute('rel', rel);
      link.setAttribute('href', href);

      if (hreflang) {
        link.setAttribute('hreflang', hreflang);
      }

      head.appendChild(link);
    }
  }
}
