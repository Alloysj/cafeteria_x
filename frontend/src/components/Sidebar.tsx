import { NavigationLinks } from './navigation';
export default function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-5 lg:block">
      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
        Workspace
      </p>
      <nav aria-label="Workspace navigation">
        <NavigationLinks vertical />
      </nav>
    </aside>
  );
}
