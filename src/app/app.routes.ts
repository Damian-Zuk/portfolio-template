import { Routes } from '@angular/router';
import { AboutPage } from './pages/about-page/about-page';
import { ProjectsPage } from './pages/projects-page/projects-page';
import { ContactPage } from './pages/contact-page/contact-page';
import { ExperiencePage } from './pages/experience-page/experience-page';
import { CvDownload } from './pages/cv-download/cv-download';

export const routes: Routes = [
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
    component: CvDownload
  }
];
