import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type * as Leaflet from 'leaflet';
import { leafletFrom, type MapPin, PlaceMap } from './place-map.component';

const pins: MapPin[] = [
  {
    id: 'agenzia-entrate-bolzano',
    label: '1',
    name: 'Agenzia delle Entrate, Bolzano office',
    coordinates: { lat: 46.4983, lon: 11.3548 },
  },
  {
    id: 'infopoint-bus-station',
    label: '2',
    name: 'südtirolmobil Infopoint, Bolzano bus station',
    coordinates: { lat: 46.4965, lon: 11.3585 },
  },
];

async function open(selected: string | null = null): Promise<ComponentFixture<PlaceMap>> {
  const fixture = TestBed.createComponent(PlaceMap);
  fixture.componentRef.setInput('pins', pins);
  fixture.componentRef.setInput('selected', selected);
  await fixture.whenStable();
  await vi.waitFor(() => expect(markers(fixture)).toHaveLength(pins.length));
  return fixture;
}

function markers(fixture: ComponentFixture<PlaceMap>): HTMLElement[] {
  const host: HTMLElement = fixture.nativeElement;
  return Array.from(host.querySelectorAll<HTMLElement>('.leaflet-marker-icon'));
}

describe('PlaceMap', () => {
  it('shows a numbered pin for each place, named after the place', async () => {
    const fixture = await open();

    expect(markers(fixture).map((m) => m.textContent?.trim())).toEqual(['1', '2']);
    expect(markers(fixture).map((m) => m.getAttribute('aria-label'))).toEqual([
      '1. Agenzia delle Entrate, Bolzano office',
      '2. südtirolmobil Infopoint, Bolzano bus station',
    ]);
  });

  it('marks the selected pin, and moves the mark when another place is selected', async () => {
    const fixture = await open('agenzia-entrate-bolzano');

    expect(markers(fixture).map((m) => m.getAttribute('aria-pressed'))).toEqual(['true', 'false']);

    fixture.componentRef.setInput('selected', 'infopoint-bus-station');
    await fixture.whenStable();

    expect(markers(fixture).map((m) => m.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(markers(fixture)[1].querySelector('.bg-background')).not.toBeNull();
    expect(markers(fixture)[0].querySelector('.bg-background')).toBeNull();
  });

  it('selects a place when its pin is tapped', async () => {
    const fixture = await open();

    markers(fixture)[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selected()).toBe('infopoint-bus-station');
  });

  it('draws the pins again when the places change', async () => {
    const fixture = await open();

    fixture.componentRef.setInput('pins', [pins[1]]);
    await fixture.whenStable();

    expect(markers(fixture)).toHaveLength(1);
  });

  it('draws an everyday place as a square, lettered pin', async () => {
    const fixture = await open();
    const everyday: MapPin = {
      id: 'unibz-main-building',
      label: 'A',
      name: 'unibz main building',
      coordinates: { lat: 46.4985, lon: 11.3505 },
      everyday: true,
    };

    fixture.componentRef.setInput('pins', [...pins, everyday]);
    await fixture.whenStable();

    const pin = markers(fixture)[2];
    expect(pin.textContent?.trim()).toBe('A');
    expect(pin.getAttribute('aria-label')).toBe('A. unibz main building');
    expect(pin.querySelector('.rounded-md')).not.toBeNull();
    expect(markers(fixture)[0].querySelector('.rounded-full')).not.toBeNull();
  });

  it('credits OpenStreetMap on the map', async () => {
    const fixture = await open();

    const credit = fixture.nativeElement.querySelector('.leaflet-control-attribution');
    expect(credit?.textContent).toContain('OpenStreetMap contributors');
    expect(credit?.querySelector('a')?.getAttribute('href')).toBe(
      'https://www.openstreetmap.org/copyright',
    );
  });
});

describe('leafletFrom', () => {
  const leaflet = { map: () => null } as unknown as typeof Leaflet;

  it('takes Leaflet from "default", as the production build gives it', () => {
    expect(leafletFrom({ default: leaflet } as unknown as typeof Leaflet)).toBe(leaflet);
  });

  it('takes Leaflet as it is, as the tests get it', () => {
    expect(leafletFrom(leaflet)).toBe(leaflet);
  });
});
