import { AppLang } from '../services/language.service';

export interface Website {
  title: string;
  /** Production origin, used to build absolute canonical and hreflang URLs. */
  url: string;
  footerText: string;
  githubLink: string;
  cvFile: string;
  languages: WebsiteLang[];
}

export interface WebsiteLang {
  label: string;
  countryCode: string;
  /** Must be one of SUPPORTED_LANGS — it becomes the URL prefix. */
  appCode: AppLang;
}