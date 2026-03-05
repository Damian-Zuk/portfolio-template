import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, filter, switchMap, map } from 'rxjs';
import { Profile } from '../interfaces/profile.interface';

interface ProfileResponse {
  profile: Profile;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {

  private url$ = new BehaviorSubject<string | null>(null);

  private profile$ = this.url$.pipe(
    filter((url): url is string => !!url),
    switchMap(url =>
      this.http.get<ProfileResponse>(url)
    ),
    map(res => res.profile)
  );

  constructor(private http: HttpClient) {}

  load(url: string) {
    this.url$.next(url);
  }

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
