import {
  CATEGORY_LABELS,
  EVERYDAY_CATEGORIES,
  everydayLabel,
  everydayPlaces,
  isEveryday,
} from './everyday-places';
import type { Place, PlaceCategory } from './place';

function place(id: string, category: PlaceCategory, steps: string[] = []): Place {
  return {
    id,
    name: id,
    category,
    steps,
    address: null,
    coordinates: { lat: 46.5, lon: 11.35 },
    openingHours: null,
    sources: [{ title: 'Official page', url: `https://example.org/${id}` }],
    lastChecked: '2026-12-09',
  };
}

describe('everydayPlaces', () => {
  it('leaves out every office, with or without steps', () => {
    const places = [
      place('agenzia', 'office', ['tax-code']),
      place('unibz-office', 'office'),
      place('shop', 'shopping'),
    ];
    expect(everydayPlaces(places).map((p) => p.id)).toEqual(['shop']);
  });

  it('sorts by category and keeps the order of places within a category', () => {
    const places = [
      place('bike-a', 'bike'),
      place('market-b', 'groceries'),
      place('campus', 'unibz'),
      place('market-a', 'groceries'),
      place('station', 'transport'),
    ];
    expect(everydayPlaces(places).map((p) => p.id)).toEqual([
      'campus',
      'market-b',
      'market-a',
      'station',
      'bike-a',
    ]);
  });

  it('gives an empty list when there are no everyday places', () => {
    expect(everydayPlaces([place('agenzia', 'office', ['tax-code'])])).toEqual([]);
  });

  it('does not change the list it is given', () => {
    const places = [place('bike', 'bike'), place('campus', 'unibz')];
    everydayPlaces(places);
    expect(places.map((p) => p.id)).toEqual(['bike', 'campus']);
  });
});

describe('isEveryday', () => {
  it('is false only for offices', () => {
    expect(isEveryday(place('agenzia', 'office'))).toBe(false);
    for (const category of EVERYDAY_CATEGORIES) {
      expect(isEveryday(place(category, category))).toBe(true);
    }
  });
});

describe('CATEGORY_LABELS', () => {
  it('names every everyday category', () => {
    for (const category of EVERYDAY_CATEGORIES) {
      expect(CATEGORY_LABELS[category]).toBeTruthy();
    }
  });
});

describe('everydayLabel', () => {
  it('counts A to Z, then AA, AB and on', () => {
    expect(everydayLabel(0)).toBe('A');
    expect(everydayLabel(1)).toBe('B');
    expect(everydayLabel(25)).toBe('Z');
    expect(everydayLabel(26)).toBe('AA');
    expect(everydayLabel(27)).toBe('AB');
    expect(everydayLabel(51)).toBe('AZ');
    expect(everydayLabel(52)).toBe('BA');
  });
});
