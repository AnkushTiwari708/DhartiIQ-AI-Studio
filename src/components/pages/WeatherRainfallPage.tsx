import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  LineChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { CloudRain, Droplets, Sun } from 'lucide-react';
import { MP_DISTRICTS } from '../../data/mpDistricts';
import {
  getDistrictMonthlyRainfallDemo,
  MP_RAINFALL_DEPARTURE_TREND_DEMO,
  MP_SUBREGION_SEASONAL_DEMO,
} from '../../data/weatherData';
import { DemoNotice } from '../shared/DemoNotice';

interface WeatherRainfallPageProps {
  selectedDistrictId: string;
  onSelectDistrict: (districtId: string) => void;
}

type WeatherSeasonWindow = 'annual' | 'monsoon' | 'rabi' | 'summer';

export function WeatherRainfallPage({
  selectedDistrictId,
  onSelectDistrict,
}: WeatherRainfallPageProps) {
  const [seasonWindow, setSeasonWindow] = useState<WeatherSeasonWindow>('annual');

  const districtIndex = Math.max(
    0,
    MP_DISTRICTS.findIndex((d) => d.id === selectedDistrictId)
  );
  const district = MP_DISTRICTS[districtIndex] ?? MP_DISTRICTS[0];

  const monthlySeries = useMemo(() => {
    const full = getDistrictMonthlyRainfallDemo(district.avgRainfallMm, districtIndex + 1);
    if (seasonWindow === 'monsoon') return full.slice(5, 9); // Jun-Sep
    if (seasonWindow === 'rabi') return [...full.slice(9, 12), ...full.slice(0, 2)]; // Oct-Feb
    if (seasonWindow === 'summer') return full.slice(2, 5); // Mar-May
    return full;
  }, [district.avgRainfallMm, districtIndex, seasonWindow]);

  const totalDemoWindowMm = monthlySeries.reduce((sum, m) => sum + m.demoRainfallMm, 0);
  const totalNormalWindowMm = monthlySeries.reduce((sum, m) => sum + m.historicalNormalMm, 0);
  const departurePct =
    totalNormalWindowMm > 0
      ? Math.round(((totalDemoWindowMm - totalNormalWindowMm) / totalNormalWindowMm) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
            Weather &amp; Rainfall Intelligence (Demo)
          </h1>
          <p className="mt-1 text-sm text-[#476053]">
            Explore synthetic monthly precipitation profiles, regional monsoon departures, and seasonal moisture patterns in Madhya Pradesh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={district.id}
            onChange={(e) => onSelectDistrict(e.target.value)}
            aria-label="Select Madhya Pradesh district for rainfall view"
            className="rounded-lg border border-[#D4E3D8] bg-white px-3 py-2 text-xs font-medium text-[#112419] focus:border-[#145335] focus:outline-none"
          >
            {MP_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.subRegion})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-[#E9F2EC] p-1">
            {[
              { id: 'annual', label: 'Full Year' },
              { id: 'monsoon', label: 'Kharif (Jun–Sep)' },
              { id: 'rabi', label: 'Rabi (Oct–Feb)' },
              { id: 'summer', label: 'Summer (Mar–May)' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSeasonWindow(tab.id as WeatherSeasonWindow)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  seasonWindow === tab.id
                    ? 'bg-white text-[#112419] shadow-sm'
                    : 'text-[#476053] hover:text-[#112419]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DemoNotice
        title="DEMO METEOROLOGICAL SERIES — NO LIVE WEATHER CONNECTED"
        description="No external IMD or live weather API is attached. All precipitation, temperature, and departure charts represent synthetic demo baselines for Madhya Pradesh."
      />

      {/* District Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Selected Window Demo Rainfall ({district.name})</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#112419] tabular-nums">
            {totalDemoWindowMm.toLocaleString()} mm
          </div>
          <div className="mt-1 text-[11px] text-[#688072]">
            Baseline normal: {totalNormalWindowMm.toLocaleString()} mm
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Demo Variance vs Historical Normal</div>
          <div
            className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
              departurePct >= 0 ? 'text-[#15803D]' : 'text-[#B45309]'
            }`}
          >
            {departurePct >= 0 ? `+${departurePct}%` : `${departurePct}%`}
          </div>
          <div className="mt-1 text-[11px] text-[#688072]">Simulated seasonal pattern</div>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Agro-Climatic Zone &amp; Sub-Region</div>
          <div className="mt-1.5 font-display text-base font-bold text-[#112419]">
            {district.agroZone}
          </div>
          <div className="mt-1 text-[11px] text-[#688072]">
            {district.subRegion} · Mean Annual {district.avgRainfallMm} mm
          </div>
        </div>
      </div>

      {/* Monthly Rainfall Visualization */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <h2 className="font-display text-base font-semibold text-[#112419]">
          Monthly Rainfall &amp; Historical Normal — {district.name} (Demo)
        </h2>
        <p className="text-xs text-[#52705F]">
          Simulated monthly precipitation (mm) compared with district normal baseline (mm)
        </p>

        <div className="mt-4 h-76 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlySeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#476053' }} />
              <YAxis tick={{ fontSize: 11, fill: '#476053' }} unit=" mm" width={58} />
              <Tooltip
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #DCE8DF',
                  fontSize: '12px',
                }}
                formatter={(value, name) => [`${Number(value ?? 0)} mm`, String(name ?? '')]}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar
                dataKey="demoRainfallMm"
                name="Demo Rainfall (mm)"
                fill="#059669"
                radius={[4, 4, 0, 0]}
                barSize={26}
              />
              <Line
                type="monotone"
                dataKey="historicalNormalMm"
                name="Historical Normal (mm)"
                stroke="#11422B"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Seasonal Comparison & Multi-Year Departure Trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <h2 className="font-display text-base font-semibold text-[#112419]">
            Seasonal Rainfall Comparison by MP Sub-Region (Demo)
          </h2>
          <p className="text-xs text-[#52705F]">Kharif vs Rabi precipitation (mm)</p>

          <div className="mt-4 h-68 w-full">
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
                  formatter={(v) => [`${Number(v ?? 0)} mm`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="kharifDemoMm" name="Kharif Demo (mm)" fill="#145335" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rabiDemoMm" name="Rabi Demo (mm)" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <h2 className="font-display text-base font-semibold text-[#112419]">
            10-Year Monsoon Departure Trend (Demo)
          </h2>
          <p className="text-xs text-[#52705F]">
            Percentage departure (%) from normal across West MP &amp; East MP
          </p>

          <div className="mt-4 h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={MP_RAINFALL_DEPARTURE_TREND_DEMO}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#476053' }} />
                <YAxis tick={{ fontSize: 11, fill: '#476053' }} unit="%" width={48} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE8DF',
                    fontSize: '12px',
                  }}
                  formatter={(v) => {
                    const num = Number(v ?? 0);
                    return [`${num > 0 ? '+' : ''}${num}%`, ''];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <ReferenceLine y={0} stroke="#688072" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="westMpPct"
                  name="West MP Departure %"
                  stroke="#145335"
                  strokeWidth={2.2}
                />
                <Line
                  type="monotone"
                  dataKey="eastMpPct"
                  name="East MP Departure %"
                  stroke="#059669"
                  strokeWidth={2.2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Agronomic Weather Insights */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <h2 className="font-display text-base font-semibold text-[#112419]">
          Seasonal Weather Insights for {district.name} (Demo Interpretation)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-[#F7FBF8] p-4 border border-[#E5EFE7]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#11422B]">
              <CloudRain className="h-4 w-4 text-[#059669]" />
              Monsoon Concentration
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#476053]">
              Roughly 88–90% of {district.name}&rsquo;s annual precipitation arrives between June and
              September. Ridge-and-furrow sowing helps prevent root asphyxia in heavy Vertisol fields
              during July–August peaks.
            </p>
          </div>

          <div className="rounded-lg bg-[#F7FBF8] p-4 border border-[#E5EFE7]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#11422B]">
              <Droplets className="h-4 w-4 text-[#0D9488]" />
              Rabi Moisture Carryover
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#476053]">
              With low October–February rainfall ({district.subRegion} averages ~35–65 mm), timely
              September showers govern residual moisture for rainfed Chickpea and Mustard planting.
            </p>
          </div>

          <div className="rounded-lg bg-[#F7FBF8] p-4 border border-[#E5EFE7]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#11422B]">
              <Sun className="h-4 w-4 text-[#D97706]" />
              Heat &amp; Evaporation Window
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#476053]">
              March–May daytime peaks above 38–41 °C limit Zaid cultivation to assured-irrigation pockets
              such as canal commands along the Narmada and Chambal valleys.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
