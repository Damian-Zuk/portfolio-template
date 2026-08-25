import { Component, Input, Signal } from '@angular/core';
import { WorkPlace } from '../../interfaces/experience.interface';
import { TechnologyStack } from '../technology-stack/technology-stack';
import { MarkdownDescription } from '../markdown-description/markdown-description';
import { AppLang, LanguageService } from '../../services/language.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-work-place-card',
  imports: [TechnologyStack, MarkdownDescription, TranslatePipe],
  templateUrl: './work-place-card.html',
  styleUrl: './work-place-card.scss',
})
export class WorkPlaceCard {
  @Input({ required: true }) workPlace!: WorkPlace;
  @Input({ required: true }) workId!: number;

  readonly descriptionLang: Signal<AppLang>;

  constructor(languageService: LanguageService) {
    this.descriptionLang = languageService.current;
  }
}
