import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnologyStack } from './technology-stack';

describe('TechnologyStack', () => {
  let component: TechnologyStack;
  let fixture: ComponentFixture<TechnologyStack>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TechnologyStack]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TechnologyStack);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
