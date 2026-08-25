import {
  Component,
  Input,
  OnInit,
  Signal
} from '@angular/core';

import { Project } from '../../interfaces/project.interface';
import { TechnologyStack } from '../technology-stack/technology-stack';
import { MarkdownDescription } from '../markdown-description/markdown-description';
import { MediaGallery } from '../media-gallery/media-gallery';
import { MediaObject } from '../../media/media-object.interface';
import { MediaMapper } from '../../media/media-object.mapper';
import { AppLang, LanguageService } from '../../services/language.service';

import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-project-card',
  imports: [TechnologyStack, MarkdownDescription, MediaGallery, TranslatePipe],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard implements OnInit {
  @Input({ required: true }) project!: Project;
  @Input({ required: true }) projectId!: number;

  readonly descriptionLang: Signal<AppLang>;

  mediaObjects!: MediaObject[];

  constructor(languageService: LanguageService) {
    this.descriptionLang = languageService.current;
  }

  ngOnInit(): void {
    this.mediaObjects = MediaMapper.map(
      `assets/projects/${this.project.directory}`,
      this.project.images
    );
  }

}
