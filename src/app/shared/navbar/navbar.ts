import { Component, ElementRef, HostListener, OnInit, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PRIMARY_OUTLET, Router, RouterModule } from '@angular/router';
import { TranslatePipe } from "@ngx-translate/core";
import { AppLang, LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import { WebsiteService } from '../../services/website.service';
import { Website } from '../../interfaces/website.interface';
import { Observable } from 'rxjs';

/** 'auto' leaves the menu to hover; 'open'/'closed' are explicit user choices that beat hover. */
type LangMenuState = 'auto' | 'open' | 'closed';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule, CommonModule, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class Navbar implements OnInit {
  website$!: Observable<Website>;
  langMenuState = signal<LangMenuState>('auto');

  private readonly langDropdown = viewChild<ElementRef<HTMLElement>>('langDropdown');
  private isHovered = false;

  constructor(
    public languageService: LanguageService,
    private themeService: ThemeService,
    private websiteService: WebsiteService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.website$ = this.websiteService.load();
  }

  get isDarkMode(): boolean {
    return this.themeService.current() === 'dark';
  }

  /** Stays on the current page, swapping only its language segment. */
  switchLanguage(lang: AppLang): void {
    this.languageService.remember(lang);
    this.langMenuState.set('closed');

    const url = this.router.parseUrl(this.router.url);
    const segments = url.root.children[PRIMARY_OUTLET]?.segments ?? [];
    const rest = segments.slice(1).map(segment => segment.path);

    this.router.navigate(['/', lang, ...rest], {
      queryParams: url.queryParams,
      fragment: url.fragment ?? undefined
    });
  }

  toggleLangMenu(): void {
    const state = this.langMenuState();
    const isVisible = state === 'open' || (state === 'auto' && this.isHovered);
    this.langMenuState.set(isVisible ? 'closed' : 'open');
  }

  onLangKeydown(event: Event): void {
    event.preventDefault();
    this.toggleLangMenu();
  }

  /** Ignores the synthetic mouse events a tap emits, so touch relies on the click toggle alone. */
  onLangPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      this.isHovered = true;
    }
  }

  onLangPointerLeave(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') {
      return;
    }
    this.isHovered = false;
    this.langMenuState.set('auto');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const dropdown = this.langDropdown()?.nativeElement;
    if (dropdown && !dropdown.contains(event.target as Node)) {
      this.langMenuState.set('auto');
    }
  }

  @HostListener('document:keydown.escape')
  closeLangMenu(): void {
    this.langMenuState.set('closed');
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }
}
