import { Link } from 'react-router-dom';
import { Badge, Card } from './components/ui';
export default function App() {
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
            Explore the menu, save your favourites to your cart, and make room
            for a better lunch.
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
              Made for your midday
            </span>
            <span aria-hidden="true" className="text-3xl">
              ☀
            </span>
          </div>
          <img
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
            alt="A colourful fresh lunch bowl"
            className="my-6 aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <Card className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Find your next favourite</p>
              <p className="mt-1 text-sm text-slate-500">
                A little inspiration for your break.
              </p>
            </div>
            <span aria-hidden="true" className="text-2xl text-blue-600">
              ↗
            </span>
          </Card>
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
