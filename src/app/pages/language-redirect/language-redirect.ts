import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import { resolveInitialLang } from '../../services/language.service';

/**
 * Entry point for `/`. Sends the visitor to their language, which cannot be
 * decided at build time — so `/` prerenders as a shell and the choice is made
 * in the browser. Language-prefixed URLs never reach this component.
 */
@Component({
  selector: 'app-language-redirect',
  template: '',
})
export class LanguageRedirect implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.router.navigate(['/', resolveInitialLang()], { replaceUrl: true });
  }
}
