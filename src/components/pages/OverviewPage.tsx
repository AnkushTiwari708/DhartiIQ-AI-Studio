import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ArrowRight, MapPin } from 'lucide-react';
import { MP_DISTRICTS } from '../../data/mpDistricts';
import { MP_PRODUCTION_TREND_DEMO } from '../../data/cropData';
import { MP_SUBREGION_SEASONAL_DEMO } from '../../data/weatherData';
import { DATASETS_CATALOG } from '../../data/datasetsCatalog';
import { PageId } from '../../types/agriculture';
import { DemoNotice } from '../shared/DemoNotice';

interface OverviewPageProps {
  selectedDistrictId: string;
  onSelectDistrict: (districtId: string) => void;
  onNavigate: (page: PageId) => void;
}

const SOIL_PARAM_DISTRIBUTION_DEMO = [
  { parameter: 'Neutral pH (6.5–7.6)', sharePct: 48, sampleCount: 10060 },
  { parameter: 'Mild Alkaline (7.7–8.2)', sharePct: 39, sampleCount: 8174 },
  { parameter: 'Low Organic Carbon (<0.5%)', sharePct: 42, sampleCount: 8803 },
  { parameter: 'Low Nitrogen (<280 kg/ha)', sharePct: 68, sampleCount: 14252 },
  { parameter: 'Adequate Potassium (>140 kg/ha)', sharePct: 86, sampleCount: 18025 },
];

const RECENT_ACTIVITY = [
  {
    id: 'act-1',
    event: 'MP District Soil Composite refreshed (Demo Sample)',
    scope: '18 Districts · 20,960 records',
    when: 'Today, 09:30 IST',
    target: 'datasets' as PageId,
  },
  {
    id: 'act-2',
    event: 'Kharif Soybean vs Rabi Wheat trend snapshot updated',
    scope: 'Malwa & Vindhya Plateau',
    when: 'Yesterday, 18:10 IST',
    target: 'crop' as PageId,
  },
  {
    id: 'act-3',
    event: 'Seasonal rainfall departure demo series validated',
    scope: 'West & East MP Sub-Divisions',
    when: '2 days ago',
    target: 'weather' as PageId,
  },
  {
    id: 'act-4',
    event: 'Explainable Crop Suitability rule weights v0.4.2 staged',
    scope: 'Simulated MLOps Registry',
    when: '4 days ago',
    target: 'mlops' as PageId,
  },
];

export function OverviewPage({
  selectedDistrictId,
  onSelectDistrict,
  onNavigate,
}: OverviewPageProps) {
  const [selectedCropSeries, setSelectedCropSeries] = useState<'all' | 'oilseed-pulse' | 'cereal'>('all');
  const activeDistrict = MP_DISTRICTS.find((d) => d.id === selectedDistrictId) ?? MP_DISTRICTS[0];

  const kpis = [
    {
      label: 'Total Datasets Cataloged',
      value: DATASETS_CATALOG.length.toString(),
      meta: '3 Demo Active · 3 Reference Schemas',
      action: () => onNavigate('datasets'),
    },
    {
      label: 'MP Districts Covered',
      value: `${MP_DISTRICTS.length} / 55`,
      meta: 'Sampled across 8 Agro-Climatic Zones',
      action: () => onNavigate('crop'),
    },
    {
      label: 'Soil Parameters Analyzed',
      value: '5 Core',
      meta: 'pH · Organic Carbon · N · P · K (Demo)',
      action: () => onNavigate('soil'),
    },
    {
      label: 'Crop Categories Covered',
      value: '4 Groups',
      meta: 'Oilseeds · Cereals · Pulses · Commercial',
      action: () => onNavigate('ai-insights'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title & Transparency Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
            Madhya Pradesh Agriculture Overview
          </h1>
          <p className="mt-1 text-sm text-[#476053]">
            Unified state-level synthesis of soil profiles, seasonal crop patterns, and rainfall baselines.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('soil')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CFE0D4] bg-white px-4 py-2 text-xs font-semibold text-[#11422B] hover:bg-[#EFF6F1] transition-colors whitespace-nowrap"
          >
            Analyze Soil Profile
          </button>
          <button
            onClick={() => onNavigate('ai-insights')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#145335] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F28] transition-colors whitespace-nowrap"
          >
            Open AI Crop Insights
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <DemoNotice
        title="DEMO & REFERENCE DATA MODE"
        description="Metrics and charts below combine public Madhya Pradesh agricultural reference schemas with clearly labeled demonstration samples. No live farm sensor or external weather API is connected."
      />

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            onClick={kpi.action}
            className="group rounded-xl border border-[#DCE8DF] bg-white p-5 text-left shadow-[0_1px_3px_rgba(16,42,27,0.04)] transition-colors hover:border-[#9EC4AA]"
          >
            <div className="text-xs font-medium text-[#52705F]">{kpi.label}</div>
            <div className="mt-2 font-display text-2xl font-bold text-[#112419] tabular-nums">
              {kpi.value}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#688072]">
              <span>{kpi.meta}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#145335] opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </button>
        ))}
      </div>

      {/* Main Focal Section: MP District Coverage Map + Selected District Intelligence */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#EDF3EE] pb-3.5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#112419]">
                Madhya Pradesh District Coverage (Demo Sample Map)
              </h2>
              <p className="text-xs text-[#52705F]">
                Click any sampled district node to inspect its agro-climatic zone, baseline soil, and crop mix.
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#52705F] whitespace-nowrap">
              18 Sampled Districts · Click to Inspect
            </span>
          </div>

          {/* Interactive Schematic Map of Madhya Pradesh */}
          <div className="mt-4 relative rounded-lg border border-[#E5EFE7] bg-[#F7FBF8] p-3">
            <svg
              viewBox="0 0 580 380"
              className="w-full h-auto max-h-[340px]"
              role="img"
              aria-label="Interactive Madhya Pradesh district coverage map"
            >
              {/* Stylized Madhya Pradesh State Boundary Silhouette */}
              <path
                d="M275,24 L318,32 L338,68 L312,96 L332,126 L372,132 L414,122 L478,130 L520,165 L502,212 L462,238 L452,292 L434,344 L388,332 L348,318 L294,312 L252,334 L198,348 L138,346 L94,322 L86,274 L74,232 L98,188 L134,174 L164,192 L192,164 L224,142 L250,96 L264,52 Z"
                fill="#E8F3EC"
                stroke="#8FB59B"
                strokeWidth="2"
              />
              {/* Narmada River Basin Guideline */}
              <path
                d="M110,308 Q225,286 335,256 T462,212"
                fill="none"
                stroke="#A7D4C0"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text x="195" y="299" fontSize="9" fill="#52705F" fontStyle="italic">
                Narmada Valley Corridor
              </text>

              {/* District Nodes */}
              {MP_DISTRICTS.map((dist) => {
                const isSelected = dist.id === activeDistrict.id;
                const fillColor = isSelected
                  ? '#11422B'
                  : dist.subRegion === 'West MP'
                    ? '#059669'
                    : dist.subRegion === 'Central MP'
                      ? '#15803D'
                      : dist.subRegion === 'East MP'
                        ? '#0D9488'
                        : '#65A30D';
                return (
                  <g
                    key={dist.id}
                    onClick={() => onSelectDistrict(dist.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${dist.name} district`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectDistrict(dist.id);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={dist.mapX}
                        cy={dist.mapY}
                        r={13}
                        fill="#145335"
                        fillOpacity={0.18}
                        stroke="#145335"
                        strokeWidth={1.5}
                      />
                    )}
                    <circle
                      cx={dist.mapX}
                      cy={dist.mapY}
                      r={isSelected ? 7 : 5.5}
                      fill={fillColor}
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                    />
                    <text
                      x={dist.mapX + 9}
                      y={dist.mapY + 3.5}
                      fontSize={isSelected ? '11' : '9.5'}
                      fontWeight={isSelected ? '700' : '500'}
                      fill={isSelected ? '#112419' : '#355040'}
                    >
                      {dist.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Sub-Region Legend */}
            <div className="mt-2 flex flex-wrap items-center gap-4 border-t border-[#E1ECE4] pt-2.5 text-[11px] text-[#476053]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" /> West MP (Malwa-Nimar)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" /> Central MP (Vindhya-Narmada)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" /> East MP (Kymore-Balaghat)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#65A30D]" /> North MP (Gird-Chambal)
              </span>
            </div>
          </div>
        </div>

        {/* Selected District Snapshot Panel */}
        <div className="xl:col-span-5 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between border-b border-[#EDF3EE] pb-3.5">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#145335]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{activeDistrict.agroZone}</span>
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#112419]">
                  {activeDistrict.name} District
                </h2>
                <div className="text-xs text-[#52705F]">
                  {activeDistrict.division} Division · {activeDistrict.subRegion} · Demo Sample
                </div>
              </div>
              <select
                value={activeDistrict.id}
                onChange={(e) => onSelectDistrict(e.target.value)}
                aria-label="Quick select Madhya Pradesh district"
                className="rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-2.5 py-1.5 text-xs font-medium text-[#112419] focus:border-[#145335] focus:outline-none"
              >
                {MP_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#F7FBF8] px-3.5 py-3 border border-[#E6EFE8]">
                <div className="text-[11px] text-[#52705F]">Dominant Soil</div>
                <div className="mt-1 text-xs font-semibold text-[#112419]">
                  {activeDistrict.dominantSoil}
                </div>
              </div>
              <div className="rounded-lg bg-[#F7FBF8] px-3.5 py-3 border border-[#E6EFE8]">
                <div className="text-[11px] text-[#52705F]">Annual Rainfall Normal</div>
                <div className="mt-1 font-mono text-sm font-semibold text-[#112419] tabular-nums">
                  {activeDistrict.avgRainfallMm.toLocaleString()} mm
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 border-t border-[#EDF3EE] pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#52705F]">Baseline Demo Soil pH</span>
                <span className="font-mono font-semibold text-[#112419] tabular-nums">
                  {activeDistrict.demoBaselineSoil.ph.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#52705F]">Baseline Organic Carbon</span>
                <span className="font-mono font-semibold text-[#112419] tabular-nums">
                  {activeDistrict.demoBaselineSoil.organicCarbon.toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#52705F]">Baseline N / P / K (kg/ha)</span>
                <span className="font-mono font-semibold text-[#112419] tabular-nums">
                  {activeDistrict.demoBaselineSoil.nitrogen} / {activeDistrict.demoBaselineSoil.phosphorus} /{' '}
                  {activeDistrict.demoBaselineSoil.potassium}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#52705F]">Primary Kharif Crops</span>
                <span className="font-medium text-[#112419]">
                  {activeDistrict.primaryKharif.join(', ')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#52705F]">Primary Rabi Crops</span>
                <span className="font-medium text-[#112419]">
                  {activeDistrict.primaryRabi.join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#EDF3EE] pt-4">
            <button
              onClick={() => onNavigate('soil')}
              className="flex-1 rounded-lg bg-[#145335] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F28] transition-colors whitespace-nowrap"
            >
              Inspect Soil Baseline
            </button>
            <button
              onClick={() => onNavigate('weather')}
              className="flex-1 rounded-lg border border-[#CFE0D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#11422B] hover:bg-[#EFF6F1] transition-colors whitespace-nowrap"
            >
              View District Rainfall
            </button>
          </div>
        </div>
      </div>

      {/* Charts Row 1: Crop Production Trends & Rainfall Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Crop Production Trends */}
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#112419]">
                MP Crop Production Trends (Demo)
              </h2>
              <p className="text-xs text-[#52705F]">Multi-season output in &rsquo;000 Tonnes</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-[#F1F6F2] p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'oilseed-pulse', label: 'Soybean & Chana' },
                { id: 'cereal', label: 'Wheat & Paddy' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCropSeries(tab.id as typeof selectedCropSeries)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    selectedCropSeries === tab.id
                      ? 'bg-white text-[#112419] shadow-sm'
                      : 'text-[#52705F] hover:text-[#112419]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MP_PRODUCTION_TREND_DEMO} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#476053' }} />
                <YAxis tick={{ fontSize: 11, fill: '#476053' }} unit="k t" width={54} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE8DF',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value ?? 0).toLocaleString()} '000 Tonnes`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {(selectedCropSeries === 'all' || selectedCropSeries === 'cereal') && (
                  <Area
                    type="monotone"
                    dataKey="wheat"
                    name="Wheat"
                    stroke="#145335"
                    fill="#145335"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                )}
                {(selectedCropSeries === 'all' || selectedCropSeries === 'oilseed-pulse') && (
                  <Area
                    type="monotone"
                    dataKey="soybean"
                    name="Soybean"
                    stroke="#059669"
                    fill="#059669"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                )}
                {(selectedCropSeries === 'all' || selectedCropSeries === 'cereal') && (
                  <Area
                    type="monotone"
                    dataKey="paddy"
                    name="Paddy"
                    stroke="#0D9488"
                    fill="#0D9488"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                )}
                {(selectedCropSeries === 'all' || selectedCropSeries === 'oilseed-pulse') && (
                  <Area
                    type="monotone"
                    dataKey="chana"
                    name="Chickpea (Chana)"
                    stroke="#65A30D"
                    fill="#65A30D"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rainfall Analytics */}
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Sub-Regional Kharif Rainfall Comparison (Demo)
            </h2>
            <p className="text-xs text-[#52705F]">
              Sample season vs historical normal (mm) across MP zones
            </p>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MP_SUBREGION_SEASONAL_DEMO}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                <XAxis
                  dataKey="region"
                  tick={{ fontSize: 10, fill: '#476053' }}
                  tickFormatter={(v: string) => v.split(' (')[0]}
                />
                <YAxis tick={{ fontSize: 11, fill: '#476053' }} unit=" mm" width={58} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE8DF',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value ?? 0)} mm`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="kharifDemoMm" name="Demo Season (mm)" fill="#145335" radius={[4, 4, 0, 0]} />
                <Bar dataKey="kharifNormalMm" name="Historical Normal (mm)" fill="#86EFAC" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Soil Parameter Distribution + Activity & Intelligence Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Sample Soil Parameter Distribution (Demo)
            </h2>
            <p className="text-xs text-[#52705F]">
              Share (%) of 20,960 synthetic MP soil composite records by agronomic threshold
            </p>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={SOIL_PARAM_DISTRIBUTION_DEMO}
                margin={{ top: 6, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#476053' }} />
                <YAxis
                  type="category"
                  dataKey="parameter"
                  width={175}
                  tick={{ fontSize: 11, fill: '#2D4738' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE8DF',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value ?? 0)}% of demo samples`, 'Share']}
                />
                <Bar dataKey="sharePct" name="Share (%)" fill="#059669" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)] flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Agriculture Intelligence Summary & Recent Activity
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#476053]">
              Across Madhya Pradesh&rsquo;s black Vertisol belts (Malwa &amp; Vindhya), exchangeable
              Potassium remains strong (86% adequate in demo samples), while low available Nitrogen (68%)
              and sub-0.5% Organic Carbon (42%) are the primary yield-limiting factors. Balancing organic
              matter before Kharif Soybean and retaining residual moisture for Rabi Chana/Wheat delivers
              the highest agronomic leverage.
            </p>

            <div className="mt-4 divide-y divide-[#EDF3EE] border-t border-[#EDF3EE]">
              {RECENT_ACTIVITY.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.target)}
                  className="flex w-full items-center justify-between py-2.5 text-left hover:bg-[#F7FBF8] px-1 rounded transition-colors"
                >
                  <div className="min-w-0 pr-3">
                    <div className="truncate text-xs font-medium text-[#112419]">{item.event}</div>
                    <div className="text-[11px] text-[#52705F]">{item.scope}</div>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#688072] tabular-nums">
                    {item.when}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
