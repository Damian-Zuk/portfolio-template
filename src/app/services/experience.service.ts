import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map, tap } from 'rxjs';
import { Experience } from '../interfaces/experience.interface';

interface ExperienceResponse {
  experience: Experience;
}

@Injectable({
  providedIn: 'root',
})
export class ExperienceService {
  private readonly dataUrl = 'assets/experience.json';

  private subject = new BehaviorSubject<Experience | null>(null);
  experience$ = this.subject.asObservable();

  constructor(private http: HttpClient) {}

  load(): Observable<Experience> {
    return this.http.get<ExperienceResponse>(this.dataUrl).pipe(
      map((response) => response.experience),
      tap((experience) => this.subject.next(experience))
    );
  }
}
