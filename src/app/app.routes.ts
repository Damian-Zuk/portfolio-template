import { Route, Routes } from '@angular/router';
import { AboutPage } from './pages/about-page/about-page';
import { ProjectsPage } from './pages/projects-page/projects-page';
import { ContactPage } from './pages/contact-page/contact-page';
import { ExperiencePage } from './pages/experience-page/experience-page';
import { CvDownload } from './pages/cv-download/cv-download';
import { LanguageRedirect } from './pages/language-redirect/language-redirect';
import { AppLang, DEFAULT_LANG, SUPPORTED_LANGS, languageGuard } from './services/language.service';

/** Pages of one language, mounted under `/en`, `/pl`, … */
const localizedRoutes = (lang: AppLang): Route => ({
  path: lang,
  data: { lang },
  canActivate: [languageGuard],
  children: [
    {
      path: "",
      component: AboutPage
    },
    {
      path: "experience",
      component: ExperiencePage
    },
    {
      path: "projects",
      component: ProjectsPage
    },
    {
      path: "contact",
      component: ContactPage
    },
    {
      path: "cv",
      component: CvDownload,
      // Nothing to index: the page only triggers the CV download.
      data: { noindex: true }
    },
    {
      path: "**",
      redirectTo: ""
    }
  ]
});

/**
 * Addresses from before the language prefix existed. The target has to be a
 * literal string: the prerenderer only turns string redirects into real redirect
 * pages, so these keep working for already-indexed links without running any JS.
 */
const legacyRoute = (path: string): Route => ({
  path,
  pathMatch: 'full',
  redirectTo: `/${DEFAULT_LANG}/${path}`
});

export const routes: Routes = [
  ...SUPPORTED_LANGS.map(localizedRoutes),
  {
    path: "",
    pathMatch: 'full',
    component: LanguageRedirect
  },
  ...['experience', 'projects', 'contact', 'cv'].map(legacyRoute),
  {
    path: "**",
    component: LanguageRedirect
  }
];
