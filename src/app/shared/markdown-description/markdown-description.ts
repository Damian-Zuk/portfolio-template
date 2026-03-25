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

    if (!this.wasInitialized) {
      const threshold = 20;
      this.showToggle = this.height  > (this.collapseHeight + threshold);
      this.showFullDescription = false;
      el.style.maxHeight = this.collapseHeight + 'px';
    } else if (this.showFullDescription) {
      el.style.maxHeight = this.height + 5 + 'px';
    }
  }

  toggleDescription() : void {
    this.showFullDescription = !this.showFullDescription;
    const el = this.descriptionRef.nativeElement;

    el.style.maxHeight = (this.showFullDescription ?
      (this.height + 5) : this.collapseHeight) + 'px';
  }
}
