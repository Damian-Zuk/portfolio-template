import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { Project } from '../interfaces/project.interface';

interface ProjectsResponse {
  projects: Project[];
}

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private readonly http = inject(HttpClient);

  private readonly dataUrl = 'assets/projects.json';

  private readonly projects$ = this.http.get<ProjectsResponse>(this.dataUrl).pipe(
    map((response) => response.projects),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  load(): Observable<Project[]> {
    return this.projects$;
  }
}
