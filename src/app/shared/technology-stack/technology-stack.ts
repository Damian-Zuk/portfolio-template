import { Component, Input } from '@angular/core';
import { TechnologyBadge } from '../technology-badge/technology-badge';
import { TechnologyMapper } from '../../mappers/technology.mapper';

@Component({
  selector: 'app-technology-stack',
  imports: [TechnologyBadge],
  templateUrl: './technology-stack.html',
  styleUrl: './technology-stack.scss',
})
export class TechnologyStack {
  @Input({ required: true }) technologies!: string[];

  constructor(public technologyMapper: TechnologyMapper) {}
}
