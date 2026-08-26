import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectCard } from './project-card';
import { Project } from '../../interfaces/project.interface';
import { appTestProviders } from '../../testing/test-providers';

const project: Project = {
  title: 'Example',
  techStack: ['Angular'],
  directory: 'example',
  images: ['p1.png'],
  yearStart: 2025,
};

describe('ProjectCard', () => {
  let component: ProjectCard;
  let fixture: ComponentFixture<ProjectCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCard],
      providers: appTestProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('project', project);
    fixture.componentRef.setInput('projectId', 0);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('maps media paths against the project directory', () => {
    expect(component.mediaObjects[0].mediaPath).toBe('assets/projects/example/p1.png');
    expect(component.mediaObjects[0].thumbnailPath).toBe('assets/projects/example/thumb_p1.jpg');
  });
});
