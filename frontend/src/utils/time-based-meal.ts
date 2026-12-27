type SampleMenuItem = {
  id: string;
  name: string;
  category: string;
  available: boolean;
};

export const mealDayparts = [
  {
    id: 'morning',
    eyebrow: 'Start your morning right',
    description: 'A warm drink or a light bite to ease into the day.',
    icon: '☀',
    preferredItemIds: ['2', '7', '1', '3', '8'],
    categories: ['Hot Beverages', 'Snacks'],
  },
  {
    id: 'lunch',
    eyebrow: 'Made for your midday',
    description: 'A hearty plate for the middle of your day.',
    icon: '☀',
    preferredItemIds: ['14', '12', '13', '15', '17', '16'],
    categories: ['Main Dishes', 'Chips & Chicken'],
  },
  {
    id: 'afternoon',
    eyebrow: 'Your afternoon break, sorted',
    description: 'A quick snack or refreshing drink for the afternoon.',
    icon: '☕',
    preferredItemIds: ['8', '6', '7', '2', '1'],
    categories: ['Snacks', 'Cold Drinks', 'Hot Beverages'],
  },
  {
    id: 'dinner',
    eyebrow: 'Something satisfying for tonight',
    description: 'Settle in with a filling cafeteria favourite.',
    icon: '🌙',
    preferredItemIds: ['15', '17', '14', '13', '16', '12'],
    categories: ['Main Dishes', 'Chips & Chicken'],
  },
  {
    id: 'late',
    eyebrow: 'A little comfort for later',
    description: 'Keep it light with a warm drink or simple snack.',
    icon: '☾',
    preferredItemIds: ['2', '3', '7', '8', '1'],
    categories: ['Hot Beverages', 'Snacks'],
  },
] as const;

export type MealDaypart = (typeof mealDayparts)[number];

const daypartBoundaries = [5, 11, 15, 18, 22];
const millisecondsPerHour = 60 * 60 * 1000;
const millisecondsPerDay = 24 * millisecondsPerHour;

function nairobiTimeParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const value = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return { hour: value('hour'), minute: value('minute'), second: value('second') };
}

export function getMealDaypart(date: Date): MealDaypart {
  const { hour } = nairobiTimeParts(date);
  if (hour >= 5 && hour < 11) return mealDayparts[0];
  if (hour >= 11 && hour < 15) return mealDayparts[1];
  if (hour >= 15 && hour < 18) return mealDayparts[2];
  if (hour >= 18 && hour < 22) return mealDayparts[3];
  return mealDayparts[4];
}

export function getFeaturedMeal<T extends SampleMenuItem>(
  items: readonly T[],
  date: Date,
) {
  const daypart = getMealDaypart(date);
  const item =
    daypart.preferredItemIds
      .map((id) => items.find((candidate) => candidate.id === id && candidate.available))
      .find((candidate) => candidate !== undefined) ??
    items.find(
      (candidate) =>
        candidate.available &&
        daypart.categories.some((category) => category === candidate.category),
    ) ??
    null;

  return { daypart, item };
}

export function getMillisecondsUntilDaypartChange(date: Date) {
  const { hour, minute, second } = nairobiTimeParts(date);
  const currentTime =
    hour * millisecondsPerHour +
    minute * 60 * 1000 +
    second * 1000 +
    date.getMilliseconds();
  const nextBoundary = daypartBoundaries
    .map((boundary) => boundary * millisecondsPerHour)
    .find((boundary) => boundary > currentTime);
  const nextChange =
    nextBoundary ?? millisecondsPerDay + daypartBoundaries[0] * millisecondsPerHour;

  return nextChange - currentTime;
}
