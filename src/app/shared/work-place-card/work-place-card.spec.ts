import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkPlaceCard } from './work-place-card';
import { WorkPlace } from '../../interfaces/experience.interface';
import { appTestProviders } from '../../testing/test-providers';

const workPlace: WorkPlace = {
  name: 'Example Ltd.',
  stack: ['PHP'],
  logo: 'logo.png',
  link: 'https://example.com',
  yearStart: 2021,
  yearEnd: 2021,
  isPresent: false,
  directory: 'example',
};

describe('WorkPlaceCard', () => {
  let component: WorkPlaceCard;
  let fixture: ComponentFixture<WorkPlaceCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPlaceCard],
      providers: appTestProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPlaceCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workPlace', workPlace);
    fixture.componentRef.setInput('workId', 0);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the active language for the description path', () => {
    expect(component.descriptionLang()).toBe('en');
  });
});
