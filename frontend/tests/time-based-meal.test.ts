import { describe, expect, it } from 'vitest';
import {
  getFeaturedMeal,
  getMealDaypart,
  getMillisecondsUntilDaypartChange,
} from '../src/utils/time-based-meal';

const menu = [
  { id: '2', name: 'African Tea', category: 'Hot Beverages', available: true },
  { id: '7', name: 'Ndazi', category: 'Snacks', available: true },
  { id: '8', name: 'Samosa', category: 'Snacks', available: true },
  { id: '12', name: 'Githeri', category: 'Main Dishes', available: true },
  { id: '14', name: 'Ugali Beef', category: 'Main Dishes', available: true },
  {
    id: '17',
    name: 'Chips & Quarter Chicken',
    category: 'Chips & Chicken',
    available: true,
  },
];

describe('time-based sample meals', () => {
  it.each([
    ['04:59', 'late'],
    ['05:00', 'morning'],
    ['10:59', 'morning'],
    ['11:00', 'lunch'],
    ['14:59', 'lunch'],
    ['15:00', 'afternoon'],
    ['17:59', 'afternoon'],
    ['18:00', 'dinner'],
    ['21:59', 'dinner'],
    ['22:00', 'late'],
    ['23:30', 'late'],
  ])('selects the %s Nairobi time meal period', (time, expected) => {
    const date = new Date(`2026-12-27T${time}:00+03:00`);

    expect(getMealDaypart(date).id).toBe(expected);
  });

  it.each([
    ['05:00', '2'],
    ['12:00', '14'],
    ['16:00', '8'],
    ['19:00', '17'],
    ['23:00', '2'],
  ])('features the appropriate available sample item at %s', (time, id) => {
    const result = getFeaturedMeal(menu, new Date(`2026-12-27T${time}:00+03:00`));

    expect(result.item?.id).toBe(id);
  });

  it('falls back to an available item in the same meal category', () => {
    const lunchMenu = menu.map((item) =>
      item.id === '14' ? { ...item, available: false } : item,
    );

    expect(
      getFeaturedMeal(lunchMenu, new Date('2026-12-27T12:00:00+03:00')).item
        ?.id,
    ).toBe('12');
  });

  it('does not feature unavailable food or unrelated categories', () => {
    const unavailableMeals = menu.map((item) => ({
      ...item,
      available: false,
    }));

    expect(
      getFeaturedMeal(
        unavailableMeals,
        new Date('2026-12-27T12:00:00+03:00'),
      ).item,
    ).toBeNull();
    expect(getFeaturedMeal([], new Date()).item).toBeNull();
  });

  it('schedules the next update at the next Nairobi daypart boundary', () => {
    expect(
      getMillisecondsUntilDaypartChange(
        new Date('2026-12-27T10:30:00+03:00'),
      ),
    ).toBe(30 * 60 * 1000);
    expect(
      getMillisecondsUntilDaypartChange(
        new Date('2026-12-27T23:00:00+03:00'),
      ),
    ).toBe(6 * 60 * 60 * 1000);
  });
});
