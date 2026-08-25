import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslatePipe } from "@ngx-translate/core";
import { LanguageService } from '../../services/language.service';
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
  website$!: Observable<Website>;
  public isDarkMode = true;

  constructor(
    public languageService: LanguageService,
    private websiteService: WebsiteService
  ) {}

  ngOnInit(): void {
    this.website$ = this.websiteService.load();
  }

  ngAfterViewInit(): void {
    this.resetThemeClass();
  }

  switchLanguage(lang: string): void {
    this.languageService.use(lang);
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
