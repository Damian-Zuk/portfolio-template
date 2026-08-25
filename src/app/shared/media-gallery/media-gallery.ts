import {
  Component,
  Input,
  AfterViewInit,
  ViewChild,
  ElementRef,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MediaObject } from '../../media/media-object.interface';
import GLightbox from 'glightbox';
import { MediaType } from '../../media/media-type.enum';

@Component({
  selector: 'app-media-gallery',
  imports: [],
  templateUrl: './media-gallery.html',
  styleUrl: './media-gallery.scss',
})
export class MediaGallery implements AfterViewInit {
  private platformId = inject(PLATFORM_ID);

  @Input({required: true}) nameId!: string;
  @Input({required: true}) mediaItems!: MediaObject[];
  
  @ViewChild('viewport', { static: true }) viewport!: ElementRef<HTMLDivElement>;

  protected lightbox!: ReturnType<typeof GLightbox>;
  
  readonly itemWidth = 180;

  async ngAfterViewInit() {
    // GLightbox touches `document` as soon as it is imported, so it must stay
    // out of the prerender pass.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const GLightbox = (await import('glightbox')).default;
    this.lightbox = GLightbox({
      selector: '.glightbox'
    });
  }

  scrollLeft() {
    this.viewport.nativeElement.scrollBy({
      left: -this.itemWidth,
      behavior: 'smooth',
    });
  }

  scrollRight() {
    this.viewport.nativeElement.scrollBy({
      left: this.itemWidth,
      behavior: 'smooth',
    });
  }

  isVideo(mediaObject: MediaObject) : boolean {
    return mediaObject.mediaType == MediaType.Video;
  }

}
