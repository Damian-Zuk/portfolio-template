import {
  Component,
  Input,
  OnInit,
  OnDestroy
} from '@angular/core';

import { Project } from '../../interfaces/project.interface';
import { TechnologyStack } from '../technology-stack/technology-stack';
import { MarkdownDescription } from '../markdown-description/markdown-description';
import { MediaGallery } from '../media-gallery/media-gallery';
import { MediaObject } from '../../media/media-object.interface';
import { MediaMapper } from '../../media/media-object.mapper';

import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-project-card',
  imports: [TechnologyStack, MarkdownDescription, MediaGallery, TranslatePipe],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard implements OnInit, OnDestroy {
  @Input({ required: true }) project!: Project;
  @Input({ required: true }) projectId!: number;

  private langSub!: Subscription;
  descriptionLang!: string;

  mediaObjects!: MediaObject[];

  constructor(
    private translateService: TranslateService
  ) {}

  ngOnInit(): void {
    this.mediaObjects = MediaMapper.map(
      `assets/projects/${this.project.directory}`,
      this.project.images
    );

    this.descriptionLang = this.translateService.getCurrentLang();
    
    this.langSub = this.translateService.onLangChange
      .subscribe(event => {
        this.descriptionLang = event.lang;
    });
  }

  ngOnDestroy(): void {
    this.langSub.unsubscribe();
  }

}
