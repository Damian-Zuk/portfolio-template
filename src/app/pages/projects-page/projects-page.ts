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

import { ProjectsService } from '../../services/projects.service';
import { ProjectCard } from '../../shared/project-card/project-card';
import { Project } from '../../interfaces/project.interface';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-projects-page',
  imports: [ProjectCard, CommonModule],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.scss',
})
export class ProjectsPage implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);

  observer!: IntersectionObserver;
  projects$!: Observable<Project[]>;

  @ViewChildren(ProjectCard, { read: ElementRef })
  projectCards!: QueryList<ElementRef>;

  constructor(public projectsService: ProjectsService) {}

  ngOnInit(): void {
    this.projectsService.load().subscribe();
    this.projects$ = this.projectsService.getProjects();
  }

  ngAfterViewInit(): void {
    // IntersectionObserver does not exist while prerendering on the server.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.initIntersectionObserver();

    this.projectCards.changes.subscribe(() => {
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
    if (!this.projectCards) return;

    this.projectCards
      .filter(card => !card.nativeElement.classList.contains('show'))
      .forEach(card => this.observer.observe(card.nativeElement));
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
