import { 
  Component,
  OnInit,
  signal
} from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SeoService } from './services/seo.service';
import { TechnologyService } from './services/technology.service';
import { Navbar } from './shared/navbar/navbar';
import { Footer } from './shared/footer/footer';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  
  protected readonly title = signal('portfolio-angular');

  constructor(
    private technologyService: TechnologyService,
    private seoService: SeoService,
  ) {}

  ngOnInit(): void {
    this.technologyService.load().subscribe();
    this.seoService.start();
  }

}
