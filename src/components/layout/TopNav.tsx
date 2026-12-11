import { useState, useRef, useEffect } from 'react';
import { Menu, MapPin, Search, Bell, ChevronDown, Check, ArrowUpRight } from 'lucide-react';
import { AppNotification, PageId } from '../../types/agriculture';
import { MP_DISTRICTS } from '../../data/mpDistricts';
import { CROP_PROFILES } from '../../data/cropData';
import { DATASETS_CATALOG } from '../../data/datasetsCatalog';

interface TopNavProps {
  onOpenMobileMenu: () => void;
  onNavigate: (page: PageId, contextDistrictId?: string) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  selectedDistrictId: string;
}

export function TopNav({
  onOpenMobileMenu,
  onNavigate,
  notifications,
  onMarkAllRead,
  selectedDistrictId,
}: TopNavProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const matchedDistricts = q
    ? MP_DISTRICTS.filter(
        (d) => d.name.toLowerCase().includes(q) || d.agroZone.toLowerCase().includes(q)
      ).slice(0, 4)
    : [];
  const matchedCrops = q
    ? CROP_PROFILES.filter(
        (c) => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
      ).slice(0, 3)
    : [];
  const matchedDatasets = q
    ? DATASETS_CATALOG.filter(
        (ds) => ds.name.toLowerCase().includes(q) || ds.category.toLowerCase().includes(q)
      ).slice(0, 3)
    : [];

  const hasResults = matchedDistricts.length + matchedCrops.length + matchedDatasets.length > 0;
  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeDistrict = MP_DISTRICTS.find((d) => d.id === selectedDistrictId);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#DCE8DF] bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left Zone: Mobile toggle + DhartiIQ Logo & Tagline + MP Location Indicator */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE8DF] text-[#112419] hover:bg-[#EFF6F1] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-base font-bold tracking-tight text-[#11422B] whitespace-nowrap">
              DhartiIQ
            </span>
            <span className="hidden text-[#9DB3A4] sm:inline" aria-hidden="true">
              /
            </span>
            <span className="hidden truncate text-xs font-medium text-[#476053] sm:inline">
              Smart Insight, for Better Farming.
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#52705F] mt-0.5">
            <MapPin className="h-3 w-3 shrink-0 text-[#059669]" />
            <span className="truncate">
              Madhya Pradesh, India · {activeDistrict ? `${activeDistrict.name} Context` : 'Statewide Scope'}
            </span>
          </div>
        </div>
      </div>

      {/* Right Zone: Search Field, Notifications, User Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block w-64 lg:w-72">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#688072]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search MP districts, crops, datasets..."
              className="h-9 w-full rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] pl-9 pr-3 text-xs text-[#112419] placeholder:text-[#688072] focus:border-[#145335] focus:bg-white focus:outline-none"
              aria-label="Search Madhya Pradesh districts, crops, or datasets"
            />
          </div>

          {searchOpen && q.length > 0 && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#DCE8DF] bg-white p-2 shadow-lg">
              {!hasResults ? (
                <div className="px-3 py-4 text-center text-xs text-[#688072]">
                  No Madhya Pradesh records matched &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {matchedDistricts.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-[#688072]">
                        MP Districts
                      </div>
                      {matchedDistricts.map((d) => (
                        <button
                          key={d.id}
                          onClick={() => {
                            onNavigate('soil', d.id);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[#EFF6F1]"
                        >
                          <div>
                            <div className="font-medium text-[#112419]">{d.name}</div>
                            <div className="text-[11px] text-[#52705F]">{d.agroZone}</div>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#145335]" />
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedCrops.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-[#688072]">
                        Crops
                      </div>
                      {matchedCrops.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            onNavigate('crop');
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[#EFF6F1]"
                        >
                          <div>
                            <div className="font-medium text-[#112419]">{c.name}</div>
                            <div className="text-[11px] text-[#52705F]">
                              {c.category} · {c.season}
                            </div>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#145335]" />
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedDatasets.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-semibold text-[#688072]">
                        Datasets
                      </div>
                      {matchedDatasets.map((ds) => (
                        <button
                          key={ds.id}
                          onClick={() => {
                            onNavigate('datasets');
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[#EFF6F1]"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="truncate font-medium text-[#112419]">{ds.name}</div>
                            <div className="text-[11px] text-[#52705F]">{ds.classification}</div>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#145335]" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE8DF] bg-white text-[#2D4738] hover:bg-[#EFF6F1] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#145335] px-1 text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#DCE8DF] bg-white p-3 shadow-lg">
              <div className="flex items-center justify-between border-b border-[#E7EFE9] pb-2">
                <span className="text-xs font-semibold text-[#112419]">Platform Activity</span>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#145335] hover:underline"
                  >
                    <Check className="h-3 w-3" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="mt-2 space-y-1.5 max-h-72 overflow-y-auto">
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.targetPage);
                      setNotifOpen(false);
                    }}
                    className={`w-full rounded-lg p-2.5 text-left transition-colors ${
                      item.unread ? 'bg-[#F3F9F5] hover:bg-[#E8F3EC]' : 'hover:bg-[#F7FAF8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#52705F]">
                      <span className="font-medium text-[#145335]">{item.category}</span>
                      <span>{item.timeLabel}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-[#112419]">{item.title}</div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#476053]">{item.detail}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex h-9 items-center gap-2 rounded-lg border border-[#DCE8DF] bg-white pl-1.5 pr-2.5 hover:bg-[#EFF6F1] transition-colors"
            aria-label="User profile menu"
          >
            <img
              src="/src/assets/images/avatar_agronomist_1796973020512.jpg"
              alt="Agronomy Lead profile portrait"
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-md object-cover bg-[#E1ECE4]"
            />
            <span className="hidden text-xs font-medium text-[#112419] sm:inline whitespace-nowrap">
              A. Tiwari
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#52705F]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#DCE8DF] bg-white p-3 shadow-lg">
              <div className="border-b border-[#E7EFE9] pb-2.5">
                <div className="text-xs font-semibold text-[#112419]">Ankush Tiwari</div>
                <div className="text-[11px] text-[#52705F]">AgriTech Analyst · Indore, MP</div>
              </div>
              <div className="mt-2 space-y-1">
                <button
                  onClick={() => {
                    onNavigate('ai-insights');
                    setProfileOpen(false);
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-[#2D4738] hover:bg-[#EFF6F1]"
                >
                  Open AI Crop Insights
                </button>
                <button
                  onClick={() => {
                    onNavigate('datasets');
                    setProfileOpen(false);
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-[#2D4738] hover:bg-[#EFF6F1]"
                >
                  Browse Dataset Catalog
                </button>
                <button
                  onClick={() => {
                    onNavigate('about');
                    setProfileOpen(false);
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-[#2D4738] hover:bg-[#EFF6F1]"
                >
                  About DhartiIQ Architecture
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
