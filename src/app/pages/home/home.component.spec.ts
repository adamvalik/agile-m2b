import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DataCleared } from '../../data-cleared';
import { Home } from './home.component';

describe('Home', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('explains in one sentence what the app is for', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('h1')?.textContent).toContain(
      'Settle into your first weeks in Bolzano.',
    );
    expect(page.querySelector('h1 + p')?.textContent).toContain(
      'For incoming exchange students at unibz.',
    );
  });

  it('leads to the checklist, which asks the intake questions first when needed', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a[href="/checklist"]');

    expect(link?.textContent).toContain('Get my checklist');
  });

  it('says that the data was removed right after "Clear my data", and moves the focus there', async () => {
    TestBed.inject(DataCleared).mark();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const notice = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]');

    expect(notice?.textContent).toContain('Your data was removed.');
    expect(notice?.textContent).toContain(
      'Your answers and progress are no longer saved in this browser.',
    );
    expect(document.activeElement).toBe(notice);
  });

  it('says it only once, not on a later visit to the first page', async () => {
    TestBed.inject(DataCleared).mark();
    await TestBed.createComponent(Home).whenStable();
    const later = TestBed.createComponent(Home);
    await later.whenStable();

    expect((later.nativeElement as HTMLElement).querySelector('[role="status"]')).toBeNull();
    expect((later.nativeElement as HTMLElement).textContent).not.toContain(
      'Your data was removed.',
    );
  });
});
