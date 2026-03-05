import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Technology } from '../interfaces/technology.interface';

interface TechnologiesResponse {
  technologies: Technology[];
}

@Injectable({
  providedIn: 'root',
})
export class TechnologyService {
  private readonly dataUrl = 'assets/technologies.json';

  private technologiesSubject = new BehaviorSubject<Technology[]>([]);
  technologies$ = this.technologiesSubject.asObservable();

  constructor(private http: HttpClient) {}

  load(): Observable<Technology[]> {
    return this.http.get<TechnologiesResponse>(this.dataUrl).pipe(
      map((response) => response.technologies),
      tap((technologies) => this.technologiesSubject.next(technologies))
    );
  }

  getAll(): Technology[] {
    return this.technologiesSubject.value;
  }

  getByLabel(label: string): Technology | undefined {
    return this.technologiesSubject.value.find((t) => t.label === label);
  }
}
