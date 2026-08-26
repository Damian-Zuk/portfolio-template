import { Injectable, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type GLightbox from 'glightbox';

type Lightbox = ReturnType<typeof GLightbox>;

/**
 * Owns the single GLightbox instance for the whole app.
 *
 * Every gallery used to build its own, so a page with 14 galleries created 14
 * instances that each bound every `.glightbox` link on the page. One instance is
 * enough — GLightbox groups slides by the `data-gallery` attribute itself.
 */
@Injectable({
  providedIn: 'root',
})
export class LightboxService implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);

  private lightbox?: Lightbox;
  private scanQueued = false;

  /**
   * Asks for a rescan of the links currently in the DOM. Safe to call from every
   * gallery: the calls made during one render pass collapse into a single scan.
   */
  refresh(): void {
    if (!isPlatformBrowser(this.platformId) || this.scanQueued) {
      return;
    }

    this.scanQueued = true;

    // Deferred so every gallery of this render pass is in the DOM before we look.
    queueMicrotask(async () => {
      this.scanQueued = false;

      const { default: createLightbox } = await import('glightbox');

      if (this.lightbox) {
        this.lightbox.reload();
      } else {
        this.lightbox = createLightbox({ selector: '.glightbox' });
      }
    });
  }

  ngOnDestroy(): void {
    this.lightbox?.destroy();
  }
}
