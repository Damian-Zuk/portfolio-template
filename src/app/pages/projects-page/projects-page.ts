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
    if (!this.projectCards) return;

    this.projectCards.forEach(card => {
      this.observer.observe(card.nativeElement);
    });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
