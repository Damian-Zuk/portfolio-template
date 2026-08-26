import {
  Component,
  Input,
  ViewChild,
  ElementRef,
  HostListener,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { MarkdownComponent } from 'ngx-markdown';


@Component({
  selector: 'app-markdown-description',
  imports: [MarkdownComponent, TranslatePipe],
  templateUrl: './markdown-description.html',
  styleUrl: './markdown-description.scss',
})
export class MarkdownDescription {
  /** Slack before a description counts as long enough to be worth collapsing. */
  private static readonly threshold = 20;

  @Input({ required: true }) markdownPath!: string;
  @Input() collapsible: boolean = true;
  @Input() collapseHeight: number = 100;
  
  @ViewChild('description') descriptionRef!: ElementRef<HTMLDivElement>;

  wasInitialized = false;
  showFullDescription = true;
  showToggle = true;
  height = 0;
  
  onMarkdownRendered() : void {
    this.updateInternalState(); 
    this.wasInitialized = true;
    setTimeout(() => {
      const el = this.descriptionRef.nativeElement;   
      el.classList.add('animated-collapse');
    }, 500);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.updateInternalState();
  }

  updateInternalState() : void {
    if (!this.collapsible)
      return;

    const el = this.descriptionRef.nativeElement;
    this.height = el.scrollHeight;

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

    el.style.maxHeight = (this.showFullDescription ?
      (this.height + 5) : this.collapseHeight) + 'px';
  }

  toggleDescription() : void {
    this.showFullDescription = !this.showFullDescription;
    const el = this.descriptionRef.nativeElement;

    el.style.maxHeight = (this.showFullDescription ?
      (this.height + 5) : this.collapseHeight) + 'px';
  }
}
