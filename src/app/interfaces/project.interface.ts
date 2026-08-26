
export interface Project {
    title: string;
    techStack: string[];
    directory: string;
    images: string[];
    yearStart: number;
    /** Absent for single-year projects. */
    yearEnd?: number;
    /** Absent when the source is not public. */
    github?: string;
    wip?: boolean;
}
