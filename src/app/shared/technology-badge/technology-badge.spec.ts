import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnologyBadge } from './technology-badge';

describe('TechnologyBadge', () => {
  let component: TechnologyBadge;
  let fixture: ComponentFixture<TechnologyBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TechnologyBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(TechnologyBadge);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('technology', { label: 'Angular', color: '#dd0031' });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('falls back to the neutral colour when the technology has none', () => {
    fixture.componentRef.setInput('technology', { label: 'Unknown', color: undefined });

    expect(component.backgroundColor).toBe('#35373a');
  });
});
