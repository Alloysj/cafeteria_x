import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import AppHeader from './Navbar';
import Sidebar from './Sidebar';
import { PageContainer } from './ui';

function RouteReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
function Footer() {
  return (
    <footer className="mt-auto border-t border-[#5A4232] bg-[#3B2314] py-6 text-[#F5EBD7]">
      <PageContainer>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <img
            src="/brand/cafeteriaX-logo-reversed.svg"
            alt="CafeteriaX — your order is brewing"
            className="h-14 w-auto max-w-full"
          />
          <span className="text-sm text-[#E8DCC4]">
            © {new Date().getFullYear()} CafeteriaX
          </span>
        </div>
      </PageContainer>
    </footer>
  );
}
export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <RouteReset />
      <AppHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 py-8 md:py-12">
        <PageContainer>
          <Outlet />
        </PageContainer>
      </main>
      <Footer />
    </div>
  );
}
export function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <RouteReset />
      <AppHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 py-8 md:py-10">
        <PageContainer>
          <Outlet />
        </PageContainer>
      </main>
      <Footer />
    </div>
  );
}
export function OperationsLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <RouteReset />
      <AppHeader />
      <div className="flex flex-1">
        <Sidebar />
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 py-8">
          <PageContainer>
            <Outlet />
          </PageContainer>
        </main>
      </div>
      <Footer />
    </div>
  );
}
