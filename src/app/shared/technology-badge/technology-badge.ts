import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Technology } from '../../interfaces/technology.interface';

@Component({
  selector: 'app-technology-badge',
  imports: [],
  templateUrl: './technology-badge.html',
  styleUrl: './technology-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TechnologyBadge {
  @Input({ required: true }) technology!: Technology;

  get backgroundColor(): string {
    return this.technology.color ?? '#35373a';
  }
}
