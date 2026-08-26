/**
 * Fills gaps in the jsdom environment the tests run in.
 *
 * The reveal-on-scroll animations use IntersectionObserver, which jsdom does not
 * implement. The components already skip it while prerendering, but tests run on
 * the browser platform, so they take the real code path and need the API present.
 */
if (typeof globalThis.IntersectionObserver === 'undefined') {
  class IntersectionObserverStub implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds: readonly number[] = [];

    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  globalThis.IntersectionObserver =
    IntersectionObserverStub as unknown as typeof IntersectionObserver;
}
