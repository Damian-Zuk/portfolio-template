import { HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';

/**
 * The markdown documents fetched so far, held for as long as the app runs.
 *
 * A service rather than module state, so it goes away with the injector that owns
 * it: prerendering builds one application per route inside a single process, and
 * the tests build one per spec.
 */
@Injectable({ providedIn: 'root' })
export class MarkdownCache {
  readonly documents = new Map<string, Observable<HttpEvent<unknown>>>();
}

/**
 * Answers a repeat request for a description out of memory.
 *
 * Every description is asked for twice: once by AssetPreloadService, warming it up
 * in the background while the about page is on screen, and again by ngx-markdown
 * when the card that shows it renders. Only the first reaches the network — the
 * second resolves without a round trip, which is what keeps the experience and
 * projects pages from opening on cards that are still filling in. Leaving this to
 * the browser's own cache would not do: the descriptions ship unhashed, so it has
 * to revalidate them.
 */
export const markdownCacheInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.method !== 'GET' || !request.url.endsWith('.md')) {
    return next(request);
  }

  const documents = inject(MarkdownCache).documents;
  const cached = documents.get(request.urlWithParams);

  if (cached) {
    return cached;
  }

  // A request that arrives while the first one is still in flight joins it instead
  // of opening a second. `shareReplay` lets go of what it holds when the request
  // fails, so a failure is retried by the next caller rather than served back for
  // the rest of the session.
  const document = next(request).pipe(shareReplay({ bufferSize: 1, refCount: false }));

  documents.set(request.urlWithParams, document);

  return document;
};
