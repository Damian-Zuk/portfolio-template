import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { Website } from '../interfaces/website.interface';

interface WebsiteResponse {
  website: Website;
}

@Injectable({
  providedIn: 'root',
})
export class WebsiteService {
  private readonly http = inject(HttpClient);

  private readonly dataUrl = 'assets/website.json';

  // Navbar, footer and SeoService all need this on every page; shared so they
  // cost one request between them instead of one each.
  private readonly website$ = this.http.get<WebsiteResponse>(this.dataUrl).pipe(
    map((response) => response.website),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  load(): Observable<Website> {
    return this.website$;
  }
}
