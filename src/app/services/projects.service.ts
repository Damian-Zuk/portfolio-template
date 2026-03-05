import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Project } from '../interfaces/project.interface';

interface ProjectsResponse {
  projects: Project[];
}

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private readonly dataUrl = 'assets/projects.json';

  private projectsSubject = new BehaviorSubject<Project[]>([]);
  projects$ = this.projectsSubject.asObservable();

  constructor(private http: HttpClient) {}

  load(): Observable<Project[]> {
    return this.http.get<ProjectsResponse>(this.dataUrl).pipe(
      map((response) => response.projects),
      tap((projects) => this.projectsSubject.next(projects))
    );
  }

  getAll(): Project[] {
    return this.projectsSubject.value;
  }

  getProjects(): Observable<Project[]> {
    return this.projects$;
  }
}
