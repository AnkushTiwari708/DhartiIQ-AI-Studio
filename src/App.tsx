import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { OverviewPage } from './components/pages/OverviewPage';
import { SoilIntelligencePage } from './components/pages/SoilIntelligencePage';
import { CropIntelligencePage } from './components/pages/CropIntelligencePage';
import { WeatherRainfallPage } from './components/pages/WeatherRainfallPage';
import { AICropInsightsPage } from './components/pages/AICropInsightsPage';
import { DatasetExplorerPage } from './components/pages/DatasetExplorerPage';
import { MLOpsMonitorPage } from './components/pages/MLOpsMonitorPage';
import { AboutPage } from './components/pages/AboutPage';
import { MP_DISTRICTS } from './data/mpDistricts';
import { AppNotification, PageId, SoilInput } from './types/agriculture';

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Demo Soil Composite Updated',
    detail: '18 Madhya Pradesh district baselines ready for interactive evaluation.',
    category: 'Data',
    timeLabel: 'Today',
    unread: true,
    targetPage: 'soil',
  },
  {
    id: 'notif-2',
    title: 'Kharif Monsoon Baseline Ready',
    detail: 'Explore synthetic June–September rainfall curves across West & East MP.',
    category: 'Weather',
    timeLabel: '2d ago',
    unread: true,
    targetPage: 'weather',
  },
  {
    id: 'notif-3',
    title: 'Simulated Pipeline v0.4.2-demo Staged',
    detail: 'Inspect validation assertions and transparent model weights in MLOps.',
    category: 'MLOps',
    timeLabel: '4d ago',
    unread: false,
    targetPage: 'mlops',
  },
];

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('indore');
  const [soilProfile, setSoilProfile] = useState<SoilInput>(
    MP_DISTRICTS[0].demoBaselineSoil
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const handleDistrictSelect = (districtId: string) => {
    setSelectedDistrictId(districtId);
    const dist = MP_DISTRICTS.find((d) => d.id === districtId);
    if (dist) {
      setSoilProfile({ ...dist.demoBaselineSoil });
    }
  };

  const handleNavigate = (page: PageId, contextDistrictId?: string) => {
    if (contextDistrictId) {
      handleDistrictSelect(contextDistrictId);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={handleDistrictSelect}
            onNavigate={(page) => handleNavigate(page)}
          />
        );
      case 'soil':
        return (
          <SoilIntelligencePage
            soilProfile={soilProfile}
            onUpdateSoilProfile={(next) => {
              setSoilProfile(next);
              setSelectedDistrictId(next.districtId);
            }}
            onNavigate={(page) => handleNavigate(page)}
          />
        );
      case 'crop':
        return <CropIntelligencePage />;
      case 'weather':
        return (
          <WeatherRainfallPage
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={handleDistrictSelect}
          />
        );
      case 'ai-insights':
        return <AICropInsightsPage sharedSoilProfile={soilProfile} />;
      case 'datasets':
        return <DatasetExplorerPage />;
      case 'mlops':
        return <MLOpsMonitorPage />;
      case 'about':
        return <AboutPage onNavigate={(page) => handleNavigate(page)} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F6FAF7] text-[#112419]">
      <Sidebar
        activePage={activePage}
        onSelectPage={(page) => handleNavigate(page)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          selectedDistrictId={selectedDistrictId}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1360px]">{renderPage()}</div>
        </main>

        <footer className="border-t border-[#DCE8DF] bg-white px-6 py-3.5 text-xs text-[#52705F]">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>DhartiIQ — Smart Insight, for Better Farming.</span>
            <span>Madhya Pradesh Agriculture Intelligence · MVP Demonstration Platform</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
