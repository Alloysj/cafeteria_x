import { useEffect, useState } from 'react';
import {
  Brand,
  NavigationLinks,
  AccountLinks,
  MobileNavigation,
} from './navigation';
import { CartBadge, CartDrawer } from './cart';
import { IconButton } from './ui';
import useAuth from '../hooks/useAuth';
export default function AppHeader() {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const showCart = !user || user.role === 'customer';
  useEffect(() => {
    if (!showCart) setCartOpen(false);
  }, [showCart]);
  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:p-4"
        href="#main-content"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="page-container flex min-h-20 items-center justify-between gap-2">
          <Brand />
          <nav aria-label="Main navigation" className="hidden lg:block">
            <NavigationLinks />
          </nav>
          <div className="flex items-center gap-2">
            {showCart && <CartBadge onClick={() => setCartOpen(true)} />}
            <div className="hidden gap-2 lg:flex">
              <AccountLinks />
            </div>
            <IconButton
              className="lg:hidden"
              label="Open navigation"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              ☰
            </IconButton>
          </div>
        </div>
      </header>
      {showCart && (
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      )}
      <MobileNavigation open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
