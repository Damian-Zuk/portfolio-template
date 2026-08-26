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
import { ExperienceService } from '../../services/experience.service';
import { Experience } from '../../interfaces/experience.interface';
import { WorkPlaceCard } from '../../shared/work-place-card/work-place-card';

import { Observable } from 'rxjs';

@Component({
  selector: 'app-experience-page',
  imports: [CommonModule, WorkPlaceCard],
  templateUrl: './experience-page.html',
  styleUrl: './experience-page.scss',
})
export class ExperiencePage implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);

  experience$!: Observable<Experience>;
  observer!: IntersectionObserver;

  @ViewChildren(WorkPlaceCard, { read: ElementRef })
  cards!: QueryList<ElementRef>;

  constructor(
    private experienceService: ExperienceService,
  ) {}

  ngOnInit(): void {
    this.experience$ = this.experienceService.load();
  }

  ngAfterViewInit(): void {
    // IntersectionObserver does not exist while prerendering on the server.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.initIntersectionObserver();

    this.cards.changes.subscribe(() => {
      this.observeCards();
    });

    this.observeCards();
  }

  private initIntersectionObserver() {
    this.observer = new IntersectionObserver(entries => {
      let revealed = 0;

      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }

        entry.target.classList.add('show');

        if (revealed > 0) {
          entry.target.classList.add(`animation-delay-${revealed}`);
        }

        revealed++;

        // Revealing is one-shot. Left observed, a card scrolled back into view
        // gains a second, different delay class and replays its animation.
        this.observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
  }

  private observeCards() {
    if (!this.cards) return;

    this.cards
      .filter(card => !card.nativeElement.classList.contains('show'))
      .forEach(card => this.observer.observe(card.nativeElement));
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

}
