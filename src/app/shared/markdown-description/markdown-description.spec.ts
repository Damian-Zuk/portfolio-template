import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarkdownDescription } from './markdown-description';
import { appTestProviders } from '../../testing/test-providers';

/** Frames the animation is given to settle before a test gives up on it. */
const frameBudget = 200;

describe('MarkdownDescription', () => {
  let component: MarkdownDescription;
  let fixture: ComponentFixture<MarkdownDescription>;
  let element: HTMLDivElement;

  const scrollY = () => window.scrollY;
  const renderedHeight = () => element.getBoundingClientRect().height;

  /** Every behaviour asked of window.scrollBy since the test began. */
  let behaviours: (ScrollBehavior | undefined)[] = [];

  /** The cap the description still had each time scroll was handed back. */
  let capsWhenScrolled: number[] = [];

  const originalScrollBy = window.scrollBy;
  const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');

  function setScroll(y: number): void {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
  }

  /**
   * jsdom lays nothing out, so the element is taught to answer the way a browser
   * would: `scrollHeight` is the full content, and the rendered box is whatever
   * the current max-height cap allows of it.
   */
  function stubLayout(contentHeight: number): void {
    Object.defineProperty(element, 'scrollHeight', {
      configurable: true,
      get: () => contentHeight,
    });

    element.getBoundingClientRect = () => {
      const cap = parseFloat(element.style.maxHeight);

      return {
        height: Number.isNaN(cap) ? contentHeight : Math.min(cap, contentHeight),
      } as DOMRect;
    };
  }

  /** Measures, collapses and settles, leaving the description showing in full. */
  function startExpanded(contentHeight: number): void {
    stubLayout(contentHeight);
    component.onMarkdownRendered();

    component.toggleDescription();
    settle();
  }

  /** Runs frames until the animation stops asking for them. Returns the ms spent. */
  function settle(): number {
    const start = performance.now();

    for (let i = 0; i < frameBudget && vi.getTimerCount() > 0; i++) {
      vi.advanceTimersToNextFrame();
    }

    return performance.now() - start;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarkdownDescription],
      providers: appTestProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(MarkdownDescription);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('markdownPath', 'assets/projects/example/description.en.md');
    await fixture.whenStable();

    element = component.descriptionRef.nativeElement;

    behaviours = [];
    capsWhenScrolled = [];
    window.scrollBy = ((options: ScrollToOptions) => {
      behaviours.push(options.behavior);
      capsWhenScrolled.push(parseFloat(element.style.maxHeight));
      setScroll(Math.max(0, window.scrollY + (options.top ?? 0)));
    }) as typeof window.scrollBy;
    setScroll(0);

    // Only the frame clock: Angular's own scheduling runs on setTimeout, and
    // faking that too would stall change detection.
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  });

  afterEach(() => {
    vi.useRealTimers();

    window.scrollBy = originalScrollBy;

    if (originalScrollY) {
      Object.defineProperty(window, 'scrollY', originalScrollY);
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('collapses at the same speed whatever the description is worth', () => {
    startExpanded(1100);
    component.toggleDescription();
    const shortOne = settle();

    // The same description grown to twice the content, so twice the distance.
    stubLayout(2100);
    component.toggleDescription();
    settle();

    component.toggleDescription();
    const longOne = settle();

    // Twice the distance at one speed is twice the time. The fixed CSS duration
    // this replaced put the ratio at 1: the long description simply flew.
    expect(longOne / shortOne).toBeGreaterThan(1.85);
    expect(longOne / shortOne).toBeLessThan(2.15);
  });

  it('gives back exactly the scroll the collapse takes away', () => {
    startExpanded(1100);
    setScroll(1500);

    const from = renderedHeight();
    component.toggleDescription();

    // Every pixel the description gives up is a pixel of scroll returned, so
    // whatever sits below it — the toggle button included — never moves.
    const drift: number[] = [];

    for (let i = 0; i < frameBudget && vi.getTimerCount() > 0; i++) {
      vi.advanceTimersToNextFrame();
      drift.push(from - renderedHeight() - (1500 - scrollY()));
    }

    expect(drift.length).toBeGreaterThan(5);
    expect(Math.max(...drift.map(Math.abs))).toBeLessThan(1);
    expect(scrollY()).toBeCloseTo(500);

    // Anything but 'instant' is handed to the browser's own smooth scrolling —
    // Bootstrap asks for that on the root element — and the scroll then trails
    // the collapse instead of keeping step with it.
    expect(behaviours.length).toBeGreaterThan(5);
    expect(behaviours.every(behavior => behavior === 'instant')).toBe(true);
  });

  it('frees the scroll room before taking the page height away', () => {
    startExpanded(1100);
    setScroll(1500);

    component.toggleDescription();
    settle();

    // Shrinking first leaves the reader scrolled past the new bottom of the
    // page, the browser hauls the position up on its own, and the correction
    // then doubles up on it. So every hand-back happens while the description
    // still has the height the frame before it left.
    expect(capsWhenScrolled.length).toBeGreaterThan(5);
    expect(capsWhenScrolled[0]).toBe(1105);
    expect(capsWhenScrolled.every(cap => cap > 100)).toBe(true);
  });

  it('lets the reader scroll while the description is collapsing', () => {
    startExpanded(1100);
    setScroll(1500);

    component.toggleDescription();
    vi.advanceTimersToNextFrame();
    vi.advanceTimersToNextFrame();

    // The reader flicks the page down halfway through the collapse.
    setScroll(scrollY() + 400);
    const flicked = scrollY();

    vi.advanceTimersToNextFrame();

    // The collapse carries on giving pixels back, but from where the reader now
    // is: their 400 survives instead of being overwritten by an absolute seek.
    expect(scrollY()).toBeLessThan(flicked);
    expect(scrollY()).toBeGreaterThan(flicked - 200);

    settle();

    expect(scrollY()).toBeCloseTo(900);
  });

  it('scrolls no further than the top of the page', () => {
    startExpanded(1100);
    setScroll(300);

    component.toggleDescription();
    settle();

    expect(scrollY()).toBe(0);
  });

  it('rides out a resize that does not reflow the text', () => {
    startExpanded(1100);
    setScroll(1500);

    component.toggleDescription();
    vi.advanceTimersToNextFrame();

    // What a mobile address bar sliding out of the way fires mid-collapse.
    component.onResize(new Event('resize'));
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    settle();

    expect(renderedHeight()).toBe(100);
    expect(scrollY()).toBeCloseTo(500);
  });

  it('leaves the scroll position alone when expanding', () => {
    stubLayout(1100);
    component.onMarkdownRendered();
    setScroll(1500);

    component.toggleDescription();
    settle();

    expect(scrollY()).toBe(1500);
    expect(renderedHeight()).toBe(1100);
  });
});
