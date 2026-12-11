import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ArrowUpDown, RotateCcw } from 'lucide-react';
import {
  CROP_PROFILES,
  DISTRICT_CROP_RECORDS,
  MP_PRODUCTION_TREND_DEMO,
} from '../../data/cropData';
import { MP_DISTRICTS } from '../../data/mpDistricts';
import { CropCategory, CropSeason } from '../../types/agriculture';
import { DemoNotice } from '../shared/DemoNotice';

export function CropIntelligencePage() {
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CropCategory>('All');
  const [seasonFilter, setSeasonFilter] = useState<'All' | CropSeason>('All');
  const [sortBy, setSortBy] = useState<'production' | 'yield' | 'area'>('production');

  const filteredRecords = useMemo(() => {
    return DISTRICT_CROP_RECORDS.filter((rec) => {
      if (districtFilter !== 'all' && rec.districtId !== districtFilter) return false;
      if (categoryFilter !== 'All' && rec.category !== categoryFilter) return false;
      if (seasonFilter !== 'All' && rec.season !== seasonFilter) return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'yield') return b.yieldKgPerHa - a.yieldKgPerHa;
      if (sortBy === 'area') return b.areaThousandHa - a.areaThousandHa;
      return b.productionThousandTonnes - a.productionThousandTonnes;
    });
  }, [districtFilter, categoryFilter, seasonFilter, sortBy]);

  const cropComparisonChartData = useMemo(() => {
    const map = new Map<
      string,
      { crop: string; production: number; area: number; yieldSum: number; count: number }
    >();
    filteredRecords.forEach((r) => {
      const existing = map.get(r.cropName) ?? {
        crop: r.cropName.split(' (')[0],
        production: 0,
        area: 0,
        yieldSum: 0,
        count: 0,
      };
      existing.production += r.productionThousandTonnes;
      existing.area += r.areaThousandHa;
      existing.yieldSum += r.yieldKgPerHa;
      existing.count += 1;
      map.set(r.cropName, existing);
    });
    return Array.from(map.values()).map((item) => ({
      crop: item.crop,
      productionTonnes: item.production,
      avgYieldKgHa: Math.round(item.yieldSum / item.count),
    }));
  }, [filteredRecords]);

  const waterVsDurationData = CROP_PROFILES.filter((c) => {
    if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
    if (seasonFilter !== 'All' && c.season !== seasonFilter) return false;
    return true;
  }).map((c) => ({
    name: c.name.split(' (')[0],
    waterReqMm: c.waterReqMm,
    avgNTarget: Math.round((c.optimalN[0] + c.optimalN[1]) / 2),
  }));

  const resetFilters = () => {
    setDistrictFilter('all');
    setCategoryFilter('All');
    setSeasonFilter('All');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
          Crop Intelligence — Madhya Pradesh
        </h1>
        <p className="mt-1 text-sm text-[#476053]">
          Compare district-wise output, seasonal Kharif/Rabi/Zaid trends, and water-use requirements across MP.
        </p>
      </div>

      <DemoNotice
        title="DEMO & REFERENCE CROP RECORDS"
        description="Geographic filters are restricted exclusively to Madhya Pradesh districts. Production and yield figures are structured demonstration subsets modeled on typical MP cropping patterns."
      />

      {/* Interactive Filter Toolbar */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            {/* MP District Filter */}
            <div>
              <label htmlFor="crop-dist-filter" className="block text-[11px] font-medium text-[#52705F]">
                MP District Scope
              </label>
              <select
                id="crop-dist-filter"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="mt-1 rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-3 py-1.5 text-xs font-medium text-[#112419] focus:border-[#145335] focus:outline-none"
              >
                <option value="all">All Sampled MP Districts</option>
                {MP_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.agroZone})
                  </option>
                ))}
              </select>
            </div>

            {/* Category Segmented Filter */}
            <div>
              <div className="text-[11px] font-medium text-[#52705F]">Crop Category</div>
              <div className="mt-1 flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F6F2] p-1">
                {(['All', 'Oilseeds', 'Cereals', 'Pulses', 'Commercial'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-white text-[#112419] shadow-sm'
                        : 'text-[#52705F] hover:text-[#112419]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Season Filter */}
            <div>
              <div className="text-[11px] font-medium text-[#52705F]">Season</div>
              <div className="mt-1 flex items-center gap-1 rounded-lg bg-[#F1F6F2] p-1">
                {(['All', 'Kharif', 'Rabi', 'Zaid'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSeasonFilter(s)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      seasonFilter === s
                        ? 'bg-white text-[#112419] shadow-sm'
                        : 'text-[#52705F] hover:text-[#112419]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {(districtFilter !== 'all' || categoryFilter !== 'All' || seasonFilter !== 'All') && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 self-start lg:self-end rounded-lg border border-[#D4E3D8] px-3 py-1.5 text-xs font-medium text-[#2D4738] hover:bg-[#EFF6F1] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Production & Yield Comparison */}
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <h2 className="font-display text-base font-semibold text-[#112419]">
            Crop Production &amp; Average Yield Comparison (Demo)
          </h2>
          <p className="text-xs text-[#52705F]">
            Production (&rsquo;000 Tonnes) vs Mean Yield (kg/ha) for active filters
          </p>

          {cropComparisonChartData.length === 0 ? (
            <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-[#D4E3D8] bg-[#F8FCF9] p-4 text-center">
              <p className="text-xs font-medium text-[#2D4738]">
                No crop records match this exact district + category + season filter.
              </p>
              <button
                onClick={resetFilters}
                className="mt-3 rounded-lg bg-[#145335] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Show All MP Crops
              </button>
            </div>
          ) : (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={cropComparisonChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                  <XAxis dataKey="crop" tick={{ fontSize: 11, fill: '#476053' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#476053' }} unit="k t" width={54} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: '#476053' }}
                    unit=" kg"
                    width={58}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #DCE8DF',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    yAxisId="left"
                    dataKey="productionTonnes"
                    name="Production ('000 t)"
                    fill="#145335"
                    radius={[4, 4, 0, 0]}
                    barSize={28}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="avgYieldKgHa"
                    name="Mean Yield (kg/ha)"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Multi-Year Seasonal Crop Trends */}
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <h2 className="font-display text-base font-semibold text-[#112419]">
            MP Multi-Year Seasonal Output Trend (Demo)
          </h2>
          <p className="text-xs text-[#52705F]">
            Statewide production trajectory (&rsquo;000 Tonnes) across major crops
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MP_PRODUCTION_TREND_DEMO} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#476053' }} />
                <YAxis tick={{ fontSize: 11, fill: '#476053' }} unit="k t" width={54} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE8DF',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`${Number(v ?? 0).toLocaleString()} '000 Tonnes`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="wheat" name="Wheat" stroke="#145335" strokeWidth={2.2} />
                <Line type="monotone" dataKey="soybean" name="Soybean" stroke="#059669" strokeWidth={2.2} />
                <Line type="monotone" dataKey="paddy" name="Paddy" stroke="#0D9488" strokeWidth={2.2} />
                <Line type="monotone" dataKey="chana" name="Chana" stroke="#65A30D" strokeWidth={2.2} />
                <Line type="monotone" dataKey="maize" name="Maize" stroke="#D97706" strokeWidth={2.2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Water Requirement & Nutrient Benchmark Chart */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Crop Water Footprint &amp; Nitrogen Target Profile (Reference Demo)
            </h2>
            <p className="text-xs text-[#52705F]">
              Compare crop water requirement (mm) against midpoint Nitrogen requirement (kg/ha)
            </p>
          </div>
        </div>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={waterVsDurationData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#476053' }} />
              <YAxis tick={{ fontSize: 11, fill: '#476053' }} width={52} />
              <Tooltip
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #DCE8DF',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="waterReqMm" name="Water Requirement (mm)" fill="#0D9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="avgNTarget" name="Midpoint N Target (kg/ha)" fill="#65A30D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* District-Wise Crop Analysis Table */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EDF3EE] pb-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              District-Wise Crop Analysis Table (Demo Sample)
            </h2>
            <p className="text-xs text-[#52705F]">
              Showing {filteredRecords.length} of {DISTRICT_CROP_RECORDS.length} sampled MP district-crop rows
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#52705F]" />
            <span className="text-xs text-[#52705F]">Sort by:</span>
            {(['production', 'yield', 'area'] as const).map((key) => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  sortBy === key
                    ? 'bg-[#145335] text-white'
                    : 'bg-[#F1F6F2] text-[#2D4738] hover:bg-[#E2EDE5]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          {filteredRecords.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#52705F]">
              No rows match the active filters.{' '}
              <button onClick={resetFilters} className="font-semibold text-[#145335] underline">
                Reset filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7EFE9] text-[#52705F]">
                  <th className="py-2.5 pr-4 font-medium">District</th>
                  <th className="py-2.5 px-3 font-medium">Agro-Climatic Zone</th>
                  <th className="py-2.5 px-3 font-medium">Crop</th>
                  <th className="py-2.5 px-3 font-medium">Season · Category</th>
                  <th className="py-2.5 px-3 text-right font-medium">Area (&rsquo;000 ha)</th>
                  <th className="py-2.5 px-3 text-right font-medium">Prod (&rsquo;000 t)</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Yield (kg/ha)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5F1]">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F9FCFA]">
                    <td className="py-2.5 pr-4 font-semibold text-[#112419] whitespace-nowrap">
                      {rec.districtName}
                    </td>
                    <td className="py-2.5 px-3 text-[#476053] whitespace-nowrap">{rec.agroZone}</td>
                    <td className="py-2.5 px-3 font-medium text-[#145335] whitespace-nowrap">
                      {rec.cropName}
                    </td>
                    <td className="py-2.5 px-3 text-[#476053] whitespace-nowrap">
                      {rec.season} · {rec.category}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#112419]">
                      {rec.areaThousandHa.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#112419]">
                      {rec.productionThousandTonnes.toLocaleString()}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums text-[#11422B]">
                      {rec.yieldKgPerHa.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
