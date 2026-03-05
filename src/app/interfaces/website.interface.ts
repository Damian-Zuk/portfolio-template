export interface Website {
  title: string;
  footerText: string;
  githubLink: string;
  languages: WebsiteLang[]; 
}

export interface WebsiteLang {
  label: string;
  countryCode: string;
  appCode: string;
}