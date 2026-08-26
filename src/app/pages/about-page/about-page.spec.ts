import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { AboutPage } from './about-page';
import { appTestProviders } from '../../testing/test-providers';
import { Profile } from '../../interfaces/profile.interface';

const profile: Profile = {
  name: 'Test',
  fullName: 'Test User',
  avatar: 'avatar.jpg',
  email: 'test@example.com',
  phone: '',
  githubLink: 'https://github.com/test',
  education: [],
  skills: { languages: [], libraries: [], environment: [] },
  certificates: [],
  languages: [],
  header: 'Hello',
  description: ['Line'],
};

describe('AboutPage', () => {
  let component: AboutPage;
  let fixture: ComponentFixture<AboutPage>;
  let httpMock: HttpTestingController;

  /** Renders the page body, which the template gates behind the profile request. */
  async function loadProfile() {
    httpMock.expectOne(req => req.url.includes('profile.')).flush({ profile });
    await fixture.whenStable();
  }

  function avatar(): HTMLImageElement {
    return fixture.nativeElement.querySelector('.profile-avatar');
  }

  function isReady(): boolean {
    return !!fixture.nativeElement.querySelector('.about-page.avatar-ready');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutPage],
      providers: appTestProviders(),
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(AboutPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('holds the animations back until the avatar has loaded', async () => {
    await loadProfile();

    expect(component.avatarReady()).toBe(false);
    expect(isReady()).toBe(false);

    avatar().dispatchEvent(new Event('load'));
    await fixture.whenStable();

    expect(component.avatarReady()).toBe(true);
    expect(isReady()).toBe(true);
  });

  it('starts the animations when the avatar fails to load', async () => {
    await loadProfile();

    avatar().dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(component.avatarReady()).toBe(true);
  });

  it('does not observe anything before the avatar is in', async () => {
    const observe = vi.spyOn(IntersectionObserver.prototype, 'observe');

    await loadProfile();
    expect(observe).not.toHaveBeenCalled();

    avatar().dispatchEvent(new Event('load'));
    await fixture.whenStable();

    expect(observe).toHaveBeenCalled();
  });

  it('starts the animations even if the avatar never resolves', async () => {
    await loadProfile();

    // The fallback timer is the only thing left to fire; the component is
    // otherwise idle, so waiting it out beats faking the zoneless scheduler.
    await new Promise(resolve => setTimeout(resolve, 3100));
    await fixture.whenStable();

    expect(component.avatarReady()).toBe(true);
  }, 10000);
});
