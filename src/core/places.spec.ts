import type { Place } from './place';
import { WEEKDAYS } from './place';
import { findPlace, loadPlaces } from './places';
import { loadSteps } from './steps';

function place(id: string, overrides: Partial<Place> = {}): Place {
  return {
    id,
    name: `Place ${id}`,
    category: 'office',
    steps: ['tax-code'],
    address: 'Piazza Giorgio Ambrosoli 24, 39100 Bolzano',
    coordinates: { lat: 46.4983, lon: 11.3548 },
    openingHours: null,
    sources: [{ title: 'Official page', url: 'https://example.org/' }],
    lastChecked: '2026-12-05',
    ...overrides,
  };
}

describe('loadPlaces', () => {
  it('returns the generated places sorted by id, each id once', () => {
    const ids = loadPlaces().map((p) => p.id);

    expect(ids).toEqual([...ids].sort());
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every place a main source and a last-checked date', () => {
    for (const p of loadPlaces()) {
      expect(p.sources.length).toBeGreaterThan(0);
      expect(p.lastChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('links offices only to steps that exist, and everyday places to none', () => {
    const stepIds = new Set(loadSteps().map((s) => s.id));

    for (const p of loadPlaces()) {
      if (p.category === 'office') {
        for (const id of p.steps) expect(stepIds.has(id)).toBe(true);
      } else {
        expect(p.steps).toEqual([]);
      }
    }
  });

  it('gives every place with opening hours all seven days, Monday first', () => {
    for (const p of loadPlaces()) {
      if (p.openingHours) expect(Object.keys(p.openingHours.days)).toEqual([...WEEKDAYS]);
    }
  });

  it('has no $schema field left over from the place files', () => {
    for (const p of loadPlaces()) {
      expect(Object.keys(p)).not.toContain('$schema');
    }
  });
});

describe('findPlace', () => {
  const places = [place('agenzia-entrate-bolzano'), place('questura-bolzano')];

  it('finds a place by id', () => {
    expect(findPlace(places, 'questura-bolzano')?.name).toBe('Place questura-bolzano');
  });

  it('returns undefined for an unknown id', () => {
    expect(findPlace(places, 'questura')).toBeUndefined();
  });
});

describe('WEEKDAYS', () => {
  it('lists the seven days once each, from Monday to Sunday', () => {
    expect(WEEKDAYS).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
  });
});
