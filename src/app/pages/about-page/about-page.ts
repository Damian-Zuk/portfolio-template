import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChildren,
  QueryList,
  ElementRef,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ProfileService } from '../../services/profile.service';
import { LanguageService } from '../../services/language.service';
import { Profile } from '../../interfaces/profile.interface';

import { Observable, startWith } from 'rxjs';
import { TranslatePipe } from "@ngx-translate/core";
import { TechnologyStack } from '../../shared/technology-stack/technology-stack';

@Component({
  selector: 'app-about-page',
  imports: [RouterModule, TechnologyStack, CommonModule, TranslatePipe],
  templateUrl: './about-page.html',
  styleUrl: './about-page.scss',
})
export class AboutPage implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);

  observer!: IntersectionObserver;
  profile$!: Observable<Profile>;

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

    this.animatedElements.changes
      .pipe(startWith(this.animatedElements))
      .subscribe(() => {
        this.initIntersectionObserver();
      });
  }

  private initIntersectionObserver() {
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
    this.observer?.disconnect();
  }
}
