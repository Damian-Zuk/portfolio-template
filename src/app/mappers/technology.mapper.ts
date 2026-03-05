import { Injectable } from '@angular/core';
import { Technology } from '../interfaces/technology.interface';
import { TechnologyService } from '../services/technology.service';

@Injectable({
  providedIn: 'root'
})
export class TechnologyMapper {
  constructor(private technologyService: TechnologyService) {}

  fromLabel(label: string): Technology {
    const technology = this.technologyService.getByLabel(label);

    if (technology) {
      return technology;
    }

    return {
      label,
      color: undefined
    };
  }
}
