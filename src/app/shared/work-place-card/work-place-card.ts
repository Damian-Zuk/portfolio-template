import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { WorkPlace } from '../../interfaces/experience.interface';
import { TechnologyStack } from '../technology-stack/technology-stack';
import { MarkdownDescription } from '../markdown-description/markdown-description';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-work-place-card',
  imports: [TechnologyStack, MarkdownDescription, TranslatePipe],
  templateUrl: './work-place-card.html',
  styleUrl: './work-place-card.scss',
})
export class WorkPlaceCard implements OnInit, OnDestroy {
  @Input({ required: true }) workPlace!: WorkPlace;
  @Input({ required: true }) workId!: number;

  private langSub!: Subscription;
  descriptionLang!: string;

  constructor(
    private translateService: TranslateService
  ) {}

  ngOnInit(): void {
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
