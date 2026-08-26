import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { Experience } from '../interfaces/experience.interface';

interface ExperienceResponse {
  experience: Experience;
}

@Injectable({
  providedIn: 'root',
})
export class ExperienceService {
  private readonly http = inject(HttpClient);

  private readonly dataUrl = 'assets/experience.json';

  private readonly experience$ = this.http.get<ExperienceResponse>(this.dataUrl).pipe(
    map((response) => response.experience),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  load(): Observable<Experience> {
    return this.experience$;
  }
}
