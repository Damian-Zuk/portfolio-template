import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ViewChildren,
  QueryList,
  ElementRef,
  PLATFORM_ID,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';

import { AssetPreloadService } from '../../services/asset-preload.service';
import { ProfileService } from '../../services/profile.service';
import { LanguageService } from '../../services/language.service';
import { Profile } from '../../interfaces/profile.interface';

import { Observable, startWith } from 'rxjs';
import { TranslatePipe } from "@ngx-translate/core";
import { TechnologyStack } from '../../shared/technology-stack/technology-stack';

/** How long to wait for the avatar before animating the page without it. */
const AVATAR_TIMEOUT_MS = 3000;

@Component({
  selector: 'app-about-page',
  imports: [RouterModule, TechnologyStack, CommonModule, TranslatePipe],
  templateUrl: './about-page.html',
  styleUrl: './about-page.scss',
})
export class AboutPage implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private assetPreload = inject(AssetPreloadService);

  observer!: IntersectionObserver;
  profile$!: Observable<Profile>;

  // Every entrance animation waits on this. The avatar is the heaviest thing on
  // the page, so without the gate the shorter animations play out — and finish —
  // while the image slot is still empty, and the page only settles afterwards.
  readonly avatarReady = signal(false);
  private avatarTimeout?: ReturnType<typeof setTimeout>;

  // Declared before `animated` so the query is refreshed first: the subscription
  // below runs while `animatedElements` is emitting and reads this.
  @ViewChild('avatar')
  avatar?: ElementRef<HTMLImageElement>;

  @ViewChildren('animated')
  animatedElements!: QueryList<ElementRef<HTMLElement>>;

  constructor(
    private profileService: ProfileService,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.profile$ = this.profileService.getProfile();
  }

  ngAfterViewInit(): void {
    // IntersectionObserver does not exist while prerendering on the server.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // This is the page every visit starts on, and both of the others are a click
    // away from it — so they are fetched from here, in the background, once this
    // one has finished loading.
    this.assetPreload.preload();

    // An avatar that never resolves must not leave the page hidden for good.
    this.avatarTimeout = setTimeout(() => this.startAnimations(), AVATAR_TIMEOUT_MS);

    this.animatedElements.changes
      .pipe(startWith(this.animatedElements))
      .subscribe(() => {
        // The avatar sits in the prerendered markup, so a cached one can already
        // be decoded by the time hydration binds its (load) handler.
        if (this.avatar?.nativeElement.complete) {
          this.startAnimations();
        }

        this.initIntersectionObserver();
      });
  }

  /**
   * Releases the page's animations. Bound to the avatar's load and error events,
   * and called by the fallback timer.
   */
  startAnimations(): void {
    if (this.avatarReady()) {
      return;
    }

    clearTimeout(this.avatarTimeout);
    this.avatarReady.set(true);
    this.initIntersectionObserver();
  }

  private initIntersectionObserver() {
    // Nothing is observed before the avatar is in, so the scroll-revealed
    // sections cannot start animating ahead of the rest of the page.
    if (!this.avatarReady()) {
      return;
    }

    this.observer?.disconnect();

    this.observer = new IntersectionObserver(entries => {
      let revealed = 0;

      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }

        const element = entry.target as HTMLElement;

        element.classList.add('show');

        if (element.classList.contains('about-section')) {
          if (revealed > 0) {
            element.classList.add(`animation-delay-${revealed * 2}`);
          }
          revealed++;
        }

        // Revealing is one-shot. Left observed, an element scrolled back into
        // view gains a second, different delay class and replays its animation.
        this.observer.unobserve(element);
      }
    }, { threshold: 0.3 });

    this.animatedElements
      .filter(elementRef => !elementRef.nativeElement.classList.contains('show'))
      .forEach(elementRef => this.observer.observe(elementRef.nativeElement));
  }

  ngOnDestroy(): void {
    clearTimeout(this.avatarTimeout);
    this.observer?.disconnect();
  }
}
