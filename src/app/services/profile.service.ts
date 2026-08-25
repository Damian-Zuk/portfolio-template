import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, catchError, map, shareReplay, switchMap } from 'rxjs';
import { Profile } from '../interfaces/profile.interface';
import { LanguageService } from './language.service';

interface ProfileResponse {
  profile: Profile;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {

  private readonly http = inject(HttpClient);
  private readonly languageService = inject(LanguageService);

  private profile$ = this.languageService.lang$.pipe(
    switchMap(lang =>
      this.http.get<ProfileResponse>(`assets/profile.${lang}.json`).pipe(
        // Caught inside the inner observable so a failed request cannot kill the
        // language stream — otherwise every later language switch is dead too.
        catchError((error: unknown) => {
          console.error(`Could not load profile for language "${lang}"`, error);
          return EMPTY;
        })
      )
    ),
    map(res => res.profile),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  getProfile(): Observable<Profile> {
    return this.profile$;
  }

  getSkills() {
    return this.profile$.pipe(map(p => p.skills));
  }

  getEducation() {
    return this.profile$.pipe(map(p => p.education));
  }
}
