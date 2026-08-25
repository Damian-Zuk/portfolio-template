import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import { WebsiteService } from '../../services/website.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-cv-download',
  template: '',
})
export class CvDownload implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private websiteService = inject(WebsiteService);
  private languageService = inject(LanguageService);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.websiteService.load().subscribe((website) => {
      const link = document.createElement('a');
      link.href = `assets/cv/${encodeURIComponent(website.cvFile)}`;
      link.download = website.cvFile;
      document.body.appendChild(link);
      link.click();
      link.remove();

      this.router.navigate(this.languageService.link());
    });
  }
}
