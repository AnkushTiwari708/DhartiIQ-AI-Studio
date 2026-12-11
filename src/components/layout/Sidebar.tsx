import {
  LayoutDashboard,
  FlaskConical,
  Sprout,
  CloudRain,
  BrainCircuit,
  Database,
  Activity,
  BookOpen,
  X,
  Leaf,
} from 'lucide-react';
import { PageId } from '../../types/agriculture';

export interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  subtitle: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, subtitle: 'MP State Summary' },
  { id: 'soil', label: 'Soil Intelligence', icon: FlaskConical, subtitle: 'pH & NPK Analyzer' },
  { id: 'crop', label: 'Crop Intelligence', icon: Sprout, subtitle: 'Yield & Seasons' },
  { id: 'weather', label: 'Weather & Rainfall', icon: CloudRain, subtitle: 'Monsoon Patterns' },
  { id: 'ai-insights', label: 'AI Crop Insights', icon: BrainCircuit, subtitle: 'Explainable Engine' },
  { id: 'datasets', label: 'Dataset Explorer', icon: Database, subtitle: 'Catalog & Previews' },
  { id: 'mlops', label: 'MLOps Monitor', icon: Activity, subtitle: 'Simulated Pipelines' },
  { id: 'about', label: 'About DhartiIQ', icon: BookOpen, subtitle: 'Architecture & Mission' },
];

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ activePage, onSelectPage, mobileOpen, onCloseMobile }: SidebarProps) {
  const handleNav = (id: PageId) => {
    onSelectPage(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0D2116]/35 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#DCE8DF] bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header inside Sidebar */}
        <div className="flex items-center justify-between border-b border-[#E7EFE9] px-5 py-4">
          <button
            onClick={() => handleNav('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145335] rounded-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#145335] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-bold tracking-tight text-[#112419] leading-tight">
                DhartiIQ
              </div>
              <div className="text-[11px] font-medium text-[#52705F] leading-tight">
                Madhya Pradesh AgriTech
              </div>
            </div>
          </button>

          <button
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#476053] hover:bg-[#EEF6F0] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary Sidebar Navigation">
          <div className="px-2.5 pb-2 text-[11px] font-medium tracking-wide text-[#688072]">
            Intelligence Modules
          </div>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNav(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#145335] ${
                      isActive
                        ? 'bg-[#145335] text-white'
                        : 'text-[#2D4738] hover:bg-[#EFF6F1] hover:text-[#112419]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#A7F3D0]' : 'text-[#52705F] group-hover:text-[#145335]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium leading-tight">{item.label}</div>
                      <div
                        className={`truncate text-[11px] leading-tight mt-0.5 ${
                          isActive ? 'text-[#CFE8D8]' : 'text-[#688072]'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Geography & Environment Context */}
        <div className="border-t border-[#E7EFE9] p-4">
          <div className="rounded-lg bg-[#F4F9F5] px-3.5 py-3 border border-[#E1ECE4]">
            <div className="text-xs font-semibold text-[#11422B]">Regional Scope</div>
            <div className="mt-1 text-xs text-[#476053]">
              Madhya Pradesh · 8 Agro-Zones · MVP Demo Environment
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
