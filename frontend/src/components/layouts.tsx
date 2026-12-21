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
    <footer className="mt-auto border-t border-slate-200 bg-white py-6">
      <PageContainer>
        <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-500">
          <span>CafeteriaX · A better cafeteria day.</span>
          <span>© {new Date().getFullYear()} CafeteriaX</span>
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
