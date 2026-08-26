import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarkdownDescription } from './markdown-description';
import { appTestProviders } from '../../testing/test-providers';

describe('MarkdownDescription', () => {
  let component: MarkdownDescription;
  let fixture: ComponentFixture<MarkdownDescription>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarkdownDescription],
      providers: appTestProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(MarkdownDescription);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('markdownPath', 'assets/projects/example/description.en.md');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
