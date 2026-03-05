import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  TranslateService,
  TranslatePipe
} from "@ngx-translate/core";
import { ProfileService } from '../../services/profile.service';
import { WebsiteService } from '../../services/website.service';
import { Observable } from 'rxjs';
import { Website } from '../../interfaces/website.interface';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule, CommonModule, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class Navbar implements OnInit, AfterViewInit {
  website$!: Observable<Website>;
  currentLang!: string;
  public isDarkMode = false;

  constructor(
    private translate: TranslateService,
    private websiteService: WebsiteService,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.website$ = this.websiteService.load();

    this.website$.subscribe(website => {
      const availableLangs = website.languages.map(l => l.appCode);

      const systemLang = navigator.language.split('-')[0];

      const matchedLang = availableLangs.includes(systemLang)
        ? systemLang : availableLangs[0];

      this.setLanguage(matchedLang);
    });
  }

  ngAfterViewInit(): void {
    this.resetThemeClass();
  }

  private setLanguage(lang: string): void {
    this.currentLang = lang;
    this.translate.use(lang);
    this.profileService.load(`assets/profile.${lang}.json`);
  }

  switchLanguage(lang: string): void {
    this.setLanguage(lang);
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
