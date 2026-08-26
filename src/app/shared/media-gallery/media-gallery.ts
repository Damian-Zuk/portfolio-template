import {
  Component,
  Input,
  AfterViewInit,
  ViewChild,
  ElementRef,
  inject
} from '@angular/core';
import { MediaObject } from '../../media/media-object.interface';
import { LightboxService } from '../../services/lightbox.service';
import { MediaType } from '../../media/media-type.enum';

@Component({
  selector: 'app-media-gallery',
  imports: [],
  templateUrl: './media-gallery.html',
  styleUrl: './media-gallery.scss',
})
export class MediaGallery implements AfterViewInit {
  private readonly lightboxService = inject(LightboxService);

  @Input({required: true}) nameId!: string;
  @Input({required: true}) mediaItems!: MediaObject[];

  @ViewChild('viewport', { static: true }) viewport!: ElementRef<HTMLDivElement>;

  readonly itemWidth = 180;

  ngAfterViewInit() {
    this.lightboxService.refresh();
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
