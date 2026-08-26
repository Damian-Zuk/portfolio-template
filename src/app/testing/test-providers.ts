import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideMarkdown } from 'ngx-markdown';

import { DEFAULT_LANG } from '../services/language.service';

/**
 * The ambient services the app's components inject, wired for tests.
 *
 * HttpClient is backed by the testing controller, so nothing reaches the network;
 * requests simply stay pending unless a test flushes them. `lang` is set for the
 * same reason the real app sets it — without it `getCurrentLang()` is undefined.
 */
export function appTestProviders(): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(),
    provideHttpClientTesting(),
    provideRouter([]),
    provideMarkdown(),
    provideTranslateService({ lang: DEFAULT_LANG }),
  ];
}
