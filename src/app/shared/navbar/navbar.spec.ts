import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { Navbar } from './navbar';
import { appTestProviders } from '../../testing/test-providers';
import { Website } from '../../interfaces/website.interface';

const WEBSITE: Website = {
  title: 'Test',
  url: 'https://example.com',
  footerText: '',
  githubLink: '',
  cvFile: '',
  languages: [
    { label: 'English', countryCode: 'GB', appCode: 'en' },
    { label: 'Polski', countryCode: 'PL', appCode: 'pl' },
  ],
};

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  let httpMock: HttpTestingController;

  /** The dropdown lives behind `@if (website$ | async)`, so the data has to land first. */
  async function renderWithWebsite(): Promise<void> {
    httpMock.expectOne('assets/website.json').flush({ website: WEBSITE });
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function dropdown(): HTMLElement {
    return fixture.nativeElement.querySelector('.lang-dropdown');
  }

  function trigger(): HTMLElement {
    return fixture.nativeElement.querySelector('.lang-selected');
  }

  function hoverWithMouse(): void {
    dropdown().dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: appTestProviders(),
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('language dropdown', () => {
    beforeEach(async () => {
      await renderWithWebsite();
    });

    it('defers to hover before the user touches it', () => {
      expect(component.langMenuState()).toBe('auto');
      expect(dropdown().classList.contains('open')).toBe(false);
      expect(dropdown().classList.contains('closed')).toBe(false);
    });

    it('hides the menu when it is clicked while open by hover', () => {
      hoverWithMouse();

      trigger().click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('closed');
      expect(dropdown().classList.contains('closed')).toBe(true);
    });

    it('reopens the menu on a second click while still hovered', () => {
      hoverWithMouse();

      trigger().click();
      fixture.detectChanges();
      trigger().click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('open');
      expect(dropdown().classList.contains('open')).toBe(true);
    });

    it('opens on the first click when there is no hover, as on touch', () => {
      trigger().click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('open');
      expect(dropdown().classList.contains('open')).toBe(true);
    });

    it('closes again on the next click when there is no hover', () => {
      trigger().click();
      fixture.detectChanges();
      trigger().click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('closed');
      expect(dropdown().classList.contains('closed')).toBe(true);
    });

    it('ignores the synthetic pointer events a tap emits', () => {
      dropdown().dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));

      trigger().click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('open');
    });

    it('hands control back to hover once the pointer leaves', () => {
      hoverWithMouse();
      trigger().click();
      fixture.detectChanges();

      dropdown().dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('auto');
      expect(dropdown().classList.contains('closed')).toBe(false);
    });

    it('closes when a click lands outside the dropdown', () => {
      trigger().click();
      fixture.detectChanges();
      expect(component.langMenuState()).toBe('open');

      document.body.click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('auto');
    });

    it('stays open when the click lands inside the dropdown', () => {
      trigger().click();
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('open');
    });

    it('toggles from the keyboard and suppresses the default scroll', () => {
      const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      trigger().dispatchEvent(event);
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('open');
      expect(event.defaultPrevented).toBe(true);
    });

    it('closes on Escape', () => {
      trigger().click();
      fixture.detectChanges();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('closed');
    });

    it('closes after a language is picked', () => {
      // The test router has no routes, so the navigation itself is stubbed out.
      const router = TestBed.inject(Router);
      router.navigate = () => Promise.resolve(true);

      trigger().click();
      fixture.detectChanges();

      component.switchLanguage('pl');
      fixture.detectChanges();

      expect(component.langMenuState()).toBe('closed');
    });
  });
});
