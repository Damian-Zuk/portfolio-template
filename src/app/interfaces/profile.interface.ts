export interface Profile {
  name: string;
  fullName: string;
  avatar: string;
  email: string;
  phone: string;
  githubLink: string;
  education: Education[];
  skills: Skills;
  certificates: Certificate[];
  languages: Language[];
  header: string;
  description: string[];
}

export interface Language {
  label: string,
  countryCode: string
}

export interface Education {
  place: string;
  title: string;
  yearStart: number;
  yearEnd: number;
  logoImage: string;
  logoLink: string;
}

export interface Skills {
  languages: string[];
  libraries: string[];
  environment: string[];
}

export interface Certificate {
  issuer: string;
  title: string;
  issueLabel: string;
  logoImage: string;
  logoLink: string;
}
