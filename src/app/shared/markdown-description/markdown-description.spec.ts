import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarkdownDescription } from './markdown-description';

describe('MarkdownDescription', () => {
  let component: MarkdownDescription;
  let fixture: ComponentFixture<MarkdownDescription>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarkdownDescription]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarkdownDescription);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
