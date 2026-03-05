export interface Experience {
  workPlaces: WorkPlace[];
}

export interface WorkPlace {
  name: string;
  stack: string[];
  logo: string;
  link: string;
  yearStart: number;
  yearEnd: number;
  isPresent: boolean;
  directory: string;
}