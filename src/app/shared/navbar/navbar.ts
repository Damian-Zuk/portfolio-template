import { Component, OnInit, AfterViewInit, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PRIMARY_OUTLET, Router, RouterModule } from '@angular/router';
import { TranslatePipe } from "@ngx-translate/core";
import { AppLang, LanguageService } from '../../services/language.service';
import { WebsiteService } from '../../services/website.service';
import { Website } from '../../interfaces/website.interface';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule, CommonModule, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class Navbar implements OnInit, AfterViewInit {
  private platformId = inject(PLATFORM_ID);

  website$!: Observable<Website>;
  public isDarkMode = true;

  constructor(
    public languageService: LanguageService,
    private websiteService: WebsiteService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.website$ = this.websiteService.load();
  }

  ngAfterViewInit(): void {
    // `document` does not exist while prerendering on the server; the initial
    // theme class is baked into index.html instead.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.resetThemeClass();
  }

  /** Stays on the current page, swapping only its language segment. */
  switchLanguage(lang: AppLang): void {
    this.languageService.remember(lang);

    const url = this.router.parseUrl(this.router.url);
    const segments = url.root.children[PRIMARY_OUTLET]?.segments ?? [];
    const rest = segments.slice(1).map(segment => segment.path);

    this.router.navigate(['/', lang, ...rest], {
      queryParams: url.queryParams,
      fragment: url.fragment ?? undefined
    });
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    this.resetThemeClass();
  }

  resetThemeClass(): void {
    document.body.classList.value =
      this.isDarkMode ? 'dark-theme' : 'light-theme';
  }
}
