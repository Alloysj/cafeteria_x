import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card } from './components/ui';
import { FoodImage } from './components/FoodImage';
import { useFoodItems } from './hooks/useFoodItems';
import { formatMoney } from './utils/money';
import {
  getFeaturedMeal,
  getMillisecondsUntilDaypartChange,
} from './utils/time-based-meal';
export default function App() {
  const { foodItems } = useFoodItems();
  const [now, setNow] = useState(() => new Date());
  const featured = getFeaturedMeal(foodItems, now);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setNow(new Date()),
      getMillisecondsUntilDaypartChange(now) + 50,
    );
    return () => window.clearTimeout(timer);
  }, [now]);

  return (
    <>
      <section className="grid items-center gap-10 py-6 lg:grid-cols-2 lg:py-12">
        <div>
          <Badge>Your everyday cafeteria, together</Badge>
          <h1 className="mt-6 max-w-xl text-4xl leading-tight sm:text-5xl lg:text-6xl">
            Good food.
            <br />
            <span className="text-blue-600">A simpler break.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
            {featured.daypart.description} Explore the menu and save your
            favourites to your cart.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn btn-primary" to="/cafeteria">
              Explore the menu <span aria-hidden="true">→</span>
            </Link>
            <Link className="btn btn-secondary" to="/register">
              Create an account
            </Link>
          </div>
          <p className="mt-5 text-sm text-slate-500">
            Menu preview available now. Online ordering is coming next.
          </p>
        </div>
        <div className="rounded-3xl border border-blue-100 bg-blue-50 p-6 sm:p-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
              {featured.daypart.eyebrow}
            </span>
            <span aria-hidden="true" className="text-3xl">
              {featured.daypart.icon}
            </span>
          </div>
          {featured.item ? (
            <>
              <div className="my-6 overflow-hidden rounded-2xl">
                <FoodImage
                  src={featured.item.image}
                  alt={featured.item.name}
                />
              </div>
              <Card className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{featured.item.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {featured.item.category} · {formatMoney(featured.item.price)}
                  </p>
                </div>
                <Link
                  aria-label={`Explore ${featured.item.name} on the menu`}
                  className="text-2xl text-blue-600"
                  to="/cafeteria"
                >
                  <span aria-hidden="true">↗</span>
                </Link>
              </Card>
            </>
          ) : (
            <Card className="my-6">
              <p className="font-semibold">No sample meals available</p>
              <p className="mt-1 text-sm text-slate-500">
                Check back soon for something to enjoy.
              </p>
            </Card>
          )}
        </div>
      </section>
      <section className="mt-12 border-t border-slate-200 pt-10">
        <h2 className="mb-6 text-2xl font-bold">
          One place for your cafeteria day
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [
              '01',
              'Explore',
              'Browse sample dishes and find something you enjoy.',
            ],
            [
              '02',
              'Make it yours',
              'Choose quantities and keep your cart across visits.',
            ],
            [
              '03',
              'Stay connected',
              'Ordering, payments, and live updates are the next steps.',
            ],
          ].map(([number, title, description]) => (
            <Card key={number}>
              <span className="text-sm font-bold text-blue-600">{number}</span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{description}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
