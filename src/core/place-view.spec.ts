import type { OpeningHours } from './place';
import {
  appointmentLabel,
  directionsLink,
  formatSlot,
  openingHoursByDay,
  WEEKDAY_NAMES,
} from './place-view';

const morning = { from: '08:30', to: '13:00' };

function hours(days: Partial<OpeningHours['days']> = {}): OpeningHours {
  return {
    appointment: 'required',
    days: {
      mon: [morning],
      tue: [morning],
      wed: [morning],
      thu: [morning],
      fri: [morning],
      sat: [],
      sun: [],
      ...days,
    },
  };
}

describe('formatSlot', () => {
  it('writes a slot in person as from–to with an en dash', () => {
    expect(formatSlot(morning)).toBe('08:30–13:00');
  });

  it('says when a slot is by phone, or by phone or video call', () => {
    expect(formatSlot({ ...morning, by: ['phone'] })).toBe('08:30–13:00 by phone');
    expect(formatSlot({ ...morning, by: ['phone', 'video'] })).toBe(
      '08:30–13:00 by phone or video call',
    );
  });

  it('treats an empty "by" as in person', () => {
    expect(formatSlot({ ...morning, by: [] })).toBe('08:30–13:00');
  });
});

describe('openingHoursByDay', () => {
  it('gives all seven days, Monday first, with their short names', () => {
    const days = openingHoursByDay(hours());

    expect(days.map((d) => d.name)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(days.map((d) => d.day)).toEqual(Object.keys(WEEKDAY_NAMES));
  });

  it('gives several slots on one day one line each', () => {
    const wed = openingHoursByDay(hours({ wed: [morning, { from: '14:00', to: '16:00' }] }))[2];

    expect(wed).toEqual({
      day: 'wed',
      name: 'Wed',
      lines: ['08:30–13:00', '14:00–16:00'],
      known: true,
    });
  });

  it('says on each line when the slots are by phone or video call', () => {
    const thu = openingHoursByDay(
      hours({
        thu: [
          { ...morning, by: ['phone', 'video'] },
          { from: '13:30', to: '15:00', by: ['phone', 'video'] },
        ],
      }),
    )[3];

    expect(thu.lines).toEqual([
      '08:30–13:00 by phone or video call',
      '13:30–15:00 by phone or video call',
    ]);
  });

  it('says "Closed" for a day without slots', () => {
    const sun = openingHoursByDay(hours())[6];

    expect(sun).toEqual({ day: 'sun', name: 'Sun', lines: ['Closed'], known: true });
  });

  it('says "Unknown" for a day no source gives, never "Closed"', () => {
    const days = openingHoursByDay(hours({ sat: null, sun: null }));

    expect(days[5]).toEqual({ day: 'sat', name: 'Sat', lines: ['Unknown'], known: false });
    expect(days[6].lines).toEqual(['Unknown']);
    expect(days.slice(0, 5).every((d) => d.known)).toBe(true);
  });
});

describe('appointmentLabel', () => {
  it('has a label for every answer, and says plainly when it is unknown', () => {
    expect(appointmentLabel('required')).toBe('By appointment only');
    expect(appointmentLabel('possible')).toBe('Walk in, or book to save time');
    expect(appointmentLabel('none')).toBe('Walk in, no booking needed');
    expect(appointmentLabel('unknown')).toBe('Booking: unknown');
  });

  it('says "Booking: unknown" for a place without opening hours', () => {
    expect(appointmentLabel(undefined)).toBe('Booking: unknown');
  });
});

describe('directionsLink', () => {
  it('links to Google Maps directions with only the coordinates of the place', () => {
    expect(directionsLink({ lat: 46.4983, lon: 11.3548 })).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=46.4983,11.3548',
    );
  });
});
