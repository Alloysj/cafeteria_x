import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFoodItems } from '../hooks/useFoodItems';
import { useCart } from '../hooks/useCart';
import { Badge, Button, FormField, PageHeader } from '../components/ui';
import { EmptyState, InlineAlert } from '../components/feedback';
import { formatMoney } from '../utils/money';
import { FoodImage } from '../components/FoodImage';

export default function Home() {
  const { foodItems } = useFoodItems();
  const { addItem, totalQuantity } = useCart();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [announcement, setAnnouncement] = useState('');
  const categories = useMemo(
    () => ['All', ...new Set(foodItems.map((item) => item.category))],
    [foodItems],
  );
  const filtered = foodItems.filter(
    (item) =>
      (category === 'All' || category === item.category) &&
      `${item.name} ${item.category}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="What's on your menu?"
        description="Take a look around. Your next favourite could be right here."
        action={
          <Link to="/orders/new" className="btn btn-secondary">
            Review order ({totalQuantity})
          </Link>
        }
      />
      <InlineAlert>
        Sample menu · These dishes and prices are for preview. Live availability
        and checkout are not available yet.
      </InlineAlert>
      <div className="my-6 max-w-lg">
        <FormField
          label="Search the menu"
          type="search"
          placeholder="Try tea, snacks, or a favourite dish"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <div
        aria-label="Menu categories"
        className="mb-8 flex gap-2 overflow-x-auto pb-2"
      >
        {categories.map((value) => (
          <Button
            key={value}
            variant={category === value ? 'primary' : 'secondary'}
            className="shrink-0"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {!filtered.length ? (
        <EmptyState
          title="No dishes found"
          description="Try a different search or explore another category."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              key={item.id}
            >
              <FoodImage src={item.image} alt={item.name} />
              <div className="p-5">
                <Badge>{item.category}</Badge>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <h2 className="text-lg font-semibold">{item.name}</h2>
                  <span className="shrink-0 font-semibold text-blue-700">
                    {formatMoney(item.price)}
                  </span>
                </div>
                <Button
                  className="mt-5 w-full"
                  disabled={!item.available}
                  onClick={() => {
                    addItem({
                      menuItemId: item.id,
                      name: item.name,
                      unitPrice: item.price,
                      imageUrl: item.image,
                    });
                    setAnnouncement(`${item.name} added to your cart.`);
                  }}
                >
                  {item.available ? 'Add to cart' : 'Unavailable'}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
