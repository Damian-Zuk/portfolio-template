import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkPlaceCard } from './work-place-card';

describe('WorkPlaceCard', () => {
  let component: WorkPlaceCard;
  let fixture: ComponentFixture<WorkPlaceCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPlaceCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkPlaceCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
