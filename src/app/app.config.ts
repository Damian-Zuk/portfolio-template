import { 
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling  } from '@angular/router';
import { provideMarkdown } from 'ngx-markdown';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

import {provideHttpClient, withFetch, withInterceptors} from "@angular/common/http";
import {provideTranslateService} from "@ngx-translate/core";
import {provideTranslateHttpLoader} from '@ngx-translate/http-loader'

import { DEFAULT_LANG, resolveInitialLang } from './services/language.service';
import { markdownCacheInterceptor } from './services/markdown-cache.interceptor';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes,  withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled'
      })),
    provideClientHydration(withEventReplay()),
    provideMarkdown(),
    // withFetch is required for prerendering: the build serves assets by
    // patching global fetch, which the default XHR backend bypasses.
    provideHttpClient(withFetch(), withInterceptors([markdownCacheInterceptor])),
    provideTranslateService({
      loader: provideTranslateHttpLoader({prefix:'./assets/i18n/', suffix:'.json'}),
      fallbackLang: DEFAULT_LANG,
      lang: resolveInitialLang()
    })
  ]
};
