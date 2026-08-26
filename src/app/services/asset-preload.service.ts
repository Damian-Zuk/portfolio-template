import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';

import { ExperienceService } from './experience.service';
import { LanguageService } from './language.service';
import { ProjectsService } from './projects.service';
import { MediaMapper } from '../media/media-object.mapper';

/**
 * Fetches, in the background, everything the experience and projects pages put on
 * screen: their data files, the descriptions written in markdown, the company logos
 * and the gallery thumbnails. Started from the about page, so that following either
 * link out of it lands on a page that is already whole.
 *
 * The media behind the thumbnails — full-size screenshots and videos, hundreds of
 * megabytes of it — is deliberately left alone. It is only ever fetched once a
 * thumbnail is clicked.
 */
@Injectable({
  providedIn: 'root',
})
export class AssetPreloadService {
  /** Prefetches allowed in flight at once, so the visible page keeps the rest. */
  private static readonly concurrency = 4;

  /** How long to hold out for an idle moment before starting regardless. */
  private static readonly idleTimeout = 2000;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);
  private readonly experienceService = inject(ExperienceService);
  private readonly projectsService = inject(ProjectsService);
  private readonly languageService = inject(LanguageService);

  /** Everything asked for so far, so a second call only picks up what is new. */
  private readonly requested = new Set<string>();

  /**
   * Starts warming up the other pages. Cheap to call more than once — a language
   * switch does, and only the descriptions of the new language are still missing.
   */
  preload(): void {
    // Prerendering resolves each page's own assets as it renders it; there is no
    // second page to get ahead of, and no browser cache to leave anything in.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.whenIdle(() => {
      // None of this is load-bearing. Whatever fails to arrive early is simply
      // requested again, in the ordinary way, by the page that renders it.
      this.fetchAll().catch(() => undefined);
    });
  }

  /**
   * Waits for the page on screen to be done — first for everything it asked for to
   * arrive, then for the browser to have a moment to spare.
   */
  private whenIdle(start: () => void): void {
    const idle = () => {
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(start, { timeout: AssetPreloadService.idleTimeout });
      } else {
        setTimeout(start, AssetPreloadService.idleTimeout);
      }
    };

    if (document.readyState === 'complete') {
      idle();
      return;
    }

    window.addEventListener('load', idle, { once: true });
  }

  private async fetchAll(): Promise<void> {
    const lang = this.languageService.current();

    const [experience, projects] = await Promise.all([
      firstValueFrom(this.experienceService.load()),
      firstValueFrom(this.projectsService.load()),
    ]);

    const documents: string[] = [];
    const images: string[] = [];

    for (const workPlace of experience.workPlaces) {
      const root = `assets/experience/${workPlace.directory}`;

      documents.push(`${root}/description.${lang}.md`);
      images.push(`${root}/${workPlace.logo}`);
    }

    for (const project of projects) {
      const root = `assets/projects/${project.directory}`;

      documents.push(`${root}/description.${lang}.md`);
      images.push(
        ...MediaMapper.map(root, project.images).map(media => media.thumbnailPath)
      );
    }

    // Descriptions first. They carry the text of every card, and its height, so a
    // page whose thumbnails are still coming in already looks like itself.
    await this.fetchEach(documents, url => this.fetchDocument(url));
    await this.fetchEach(images, url => this.fetchImage(url));
  }

  /** Runs `fetch` over the urls not asked for yet, a few of them at a time. */
  private async fetchEach(urls: string[], fetch: (url: string) => Promise<void>): Promise<void> {
    const pending = urls.filter(url => !this.requested.has(url));

    for (const url of pending) {
      this.requested.add(url);
    }

    // One iterator shared between the workers: each takes the next url as it frees
    // up, so a slow fetch holds up nothing but itself.
    const queue = pending[Symbol.iterator]();

    const workers = Array.from(
      { length: Math.min(AssetPreloadService.concurrency, pending.length) },
      async () => {
        for (const url of queue) {
          await fetch(url).catch(() => undefined);
        }
      }
    );

    await Promise.all(workers);
  }

  /**
   * Kept by `markdownCacheInterceptor`, which is what later lets ngx-markdown
   * render the description without going near the network.
   */
  private async fetchDocument(url: string): Promise<void> {
    await firstValueFrom(this.http.get(url, { responseType: 'text' }));
  }

  /**
   * Leaves the image in the browser's cache, where the `<img>` that eventually
   * shows it picks it up — decoded, and without a request of its own.
   */
  private fetchImage(url: string): Promise<void> {
    return new Promise(resolve => {
      const image = new Image();

      // A prefetch that fails resolves like any other: the page will ask for the
      // image again when it renders it.
      image.onload = image.onerror = () => resolve();

      // Explicitly last in line — none of this is on screen yet.
      image.fetchPriority = 'low';
      image.src = url;
    });
  }
}
