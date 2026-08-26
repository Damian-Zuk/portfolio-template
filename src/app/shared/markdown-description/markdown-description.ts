import {
  Component,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { MarkdownComponent } from 'ngx-markdown';


@Component({
  selector: 'app-markdown-description',
  imports: [MarkdownComponent, TranslatePipe],
  templateUrl: './markdown-description.html',
  styleUrl: './markdown-description.scss',
})
export class MarkdownDescription implements OnDestroy {
  /** Slack before a description counts as long enough to be worth collapsing. */
  private static readonly threshold = 20;

  /** Slack added to the expanded cap, so rounding never clips the last line. */
  private static readonly slack = 5;

  /** How fast the description grows and shrinks, in pixels per second. */
  private static readonly speed = 3000;

  /**
   * Bounds on the derived duration: short moves stay visible, long ones brisk.
   * The ceiling is set clear of the longest description this site actually has,
   * so it only ever catches an outlier — every pixel it trims is a pixel that
   * goes back to travelling faster than the rest.
   */
  private static readonly minDuration = 200;
  private static readonly maxDuration = 1200;

  private readonly platformId = inject(PLATFORM_ID);

  @Input({ required: true }) markdownPath!: string;
  @Input() collapsible: boolean = true;
  @Input() collapseHeight: number = 100;

  @ViewChild('description') descriptionRef!: ElementRef<HTMLDivElement>;

  wasInitialized = false;
  showFullDescription = true;
  showToggle = true;
  height = 0;

  /** Handle of the running collapse/expand, 0 when nothing is animating. */
  private frame = 0;

  onMarkdownRendered() : void {
    this.updateInternalState();
    this.wasInitialized = true;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.updateInternalState();
  }

  updateInternalState() : void {
    if (!this.collapsible)
      return;

    const el = this.descriptionRef.nativeElement;
    const height = el.scrollHeight;

    // Reflowed text invalidates wherever an in-flight animation was heading, so
    // it snaps to the new cap. A resize that leaves the text alone must not stop
    // it — on mobile the address bar sliding away as the page scrolls fires one
    // mid-collapse.
    if (height === this.height && this.frame) {
      return;
    }

    this.cancelAnimation();
    this.height = height;

    // Recomputed on every measurement, not just the first: a language switch
    // swaps in text of a different length, and so does a resize.
    this.showToggle = this.height > (this.collapseHeight + MarkdownDescription.threshold);

    if (!this.showToggle) {
      // Short enough to show whole — drop the cap, or the text stays clipped
      // with no button left to expand it.
      this.showFullDescription = true;
      el.style.maxHeight = '';
      return;
    }

    if (!this.wasInitialized) {
      this.showFullDescription = false;
    }

    el.style.maxHeight = this.targetHeight() + 'px';
  }

  toggleDescription() : void {
    // Re-measured here as well: images and late-loading fonts can change the
    // content height after the last measurement.
    this.height = this.descriptionRef.nativeElement.scrollHeight;
    this.showFullDescription = !this.showFullDescription;

    this.animateTo(this.targetHeight());
  }

  ngOnDestroy(): void {
    this.cancelAnimation();
  }

  /** The cap the description settles at in its current state. */
  private targetHeight(): number {
    return this.showFullDescription
      ? this.height + MarkdownDescription.slack
      : this.collapseHeight;
  }

  /**
   * Drives the height and the page scroll from one loop rather than leaving the
   * height to a CSS transition: the two have to move in lockstep, and a
   * transition offers nothing to follow along with.
   */
  private animateTo(target: number): void {
    const el = this.descriptionRef.nativeElement;

    this.cancelAnimation();

    if (!isPlatformBrowser(this.platformId)) {
      el.style.maxHeight = target + 'px';
      return;
    }

    const from = el.getBoundingClientRect().height;
    const distance = Math.abs(target - from);

    if (distance < 1 || this.prefersReducedMotion()) {
      this.giveBack(from - target);
      el.style.maxHeight = target + 'px';
      return;
    }

    const duration = MarkdownDescription.durationFor(distance);
    const start = performance.now();
    let given = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = MarkdownDescription.ease(progress);
      const height = from + (target - from) * eased;

      // Scroll first, shrink second. The other way round the page loses its
      // height while the reader is still scrolled past the new bottom, the
      // browser hauls the position up to meet it, and this correction then lands
      // on top of that — sending the page further than the collapse was worth.
      this.giveBack((from - height) - given);
      given = from - height;

      el.style.maxHeight = height + 'px';

      this.frame = progress < 1 ? requestAnimationFrame(step) : 0;
    };

    this.frame = requestAnimationFrame(step);
  }

  /**
   * Hands back the pixels the description has just given up, so that whatever
   * sits below it stays put while it shrinks.
   *
   * Relative, and only ever by the pixels of a single frame: the reader is free
   * to scroll during the animation and their scrolling composes with this,
   * whereas an absolute position would overwrite it on the very next frame and
   * hold the page still until the collapse finished. Expanding passes a negative
   * count and is left alone — the page grows below the reader, not above.
   *
   * Bootstrap's reboot sets `scroll-behavior: smooth` on the root element, which
   * hands an ordinary scroll to the browser's own animation. `instant` is the one
   * behaviour that overrides the stylesheet; `auto` defers to it.
   */
  private giveBack(pixels: number): void {
    if (pixels > 0) {
      window.scrollBy({ top: -pixels, behavior: 'instant' });
    }
  }

  private cancelAnimation(): void {
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  /** Distance over speed, kept inside bounds that stay comfortable to watch. */
  private static durationFor(distance: number): number {
    const ms = (distance / MarkdownDescription.speed) * 1000;

    return Math.min(
      MarkdownDescription.maxDuration,
      Math.max(MarkdownDescription.minDuration, ms),
    );
  }

  /** ease-in-out: gentle at both ends, even speed through the middle. */
  private static ease(progress: number): number {
    return progress < 0.5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  }
}
