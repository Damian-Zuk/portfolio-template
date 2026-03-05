import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChildren,
  QueryList,
  ElementRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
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
    this.initIntersectionObserver();

    this.cards.changes.subscribe(() => {
      this.observeCards();
    });

    this.observeCards();
  }

  private initIntersectionObserver() {
    this.observer = new IntersectionObserver(entries => {
      let count = 0;

      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');

          if (count > 0) {
            entry.target.classList.add(`animation-delay-${count}`);
          }

          count++;
        }
      });
    }, { threshold: 0.1 });
  }

  private observeCards() {
    if (!this.cards) return;

    this.cards.forEach(card => {
      this.observer.observe(card.nativeElement);
    });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

}
