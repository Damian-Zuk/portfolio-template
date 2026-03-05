import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Website } from '../interfaces/website.interface';

interface WebsiteResponse {
  website: Website;
}

@Injectable({
  providedIn: 'root',
})
export class WebsiteService {
  private readonly dataUrl = 'assets/website.json';

  private websiteSubject = new BehaviorSubject<Website | null>(null);
  website$ = this.websiteSubject.asObservable();

  constructor(private http: HttpClient) {}

  load(): Observable<Website> {
    return this.http.get<WebsiteResponse>(this.dataUrl).pipe(
      map((response) => response.website),
      tap((website) => this.websiteSubject.next(website))
    );
  }
}
