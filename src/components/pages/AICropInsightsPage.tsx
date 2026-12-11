import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { CheckCircle2, AlertTriangle, AlertCircle, RefreshCw } from 'lucide-react';
import { MP_DISTRICTS } from '../../data/mpDistricts';
import { CROP_PROFILES } from '../../data/cropData';
import { CropSeason, SoilInput } from '../../types/agriculture';
import { generateExplainableCropInsight } from '../../utils/agronomyLogic';
import { DemoNotice } from '../shared/DemoNotice';

interface AICropInsightsPageProps {
  sharedSoilProfile: SoilInput;
}

export function AICropInsightsPage({ sharedSoilProfile }: AICropInsightsPageProps) {
  const [districtId, setDistrictId] = useState<string>(sharedSoilProfile.districtId || 'indore');
  const [cropId, setCropId] = useState<string>('soybean');
  const [season, setSeason] = useState<CropSeason>('Kharif');
  const [soilForm, setSoilForm] = useState<SoilInput>(sharedSoilProfile);
  const [formError, setFormError] = useState<string | null>(null);

  const [activeQuery, setActiveQuery] = useState<{
    districtId: string;
    cropId: string;
    season: CropSeason;
    soil: SoilInput;
  }>({
    districtId: sharedSoilProfile.districtId || 'indore',
    cropId: 'soybean',
    season: 'Kharif',
    soil: sharedSoilProfile,
  });

  const handleDistrictChange = (nextDistrictId: string) => {
    setDistrictId(nextDistrictId);
    const dist = MP_DISTRICTS.find((d) => d.id === nextDistrictId);
    if (dist) {
      setSoilForm({ ...dist.demoBaselineSoil });
    }
  };

  const handleCropChange = (nextCropId: string) => {
    setCropId(nextCropId);
    const crop = CROP_PROFILES.find((c) => c.id === nextCropId);
    if (crop) {
      setSeason(crop.season);
    }
  };

  const handleSyncFromSoilModule = () => {
    setDistrictId(sharedSoilProfile.districtId);
    setSoilForm({ ...sharedSoilProfile });
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      Number.isNaN(soilForm.ph) ||
      soilForm.ph < 3.5 ||
      soilForm.ph > 10 ||
      Number.isNaN(soilForm.organicCarbon) ||
      soilForm.organicCarbon < 0.05 ||
      soilForm.organicCarbon > 2.5 ||
      Number.isNaN(soilForm.nitrogen) ||
      soilForm.nitrogen < 40 ||
      soilForm.nitrogen > 700 ||
      Number.isNaN(soilForm.phosphorus) ||
      soilForm.phosphorus < 2 ||
      soilForm.phosphorus > 120 ||
      Number.isNaN(soilForm.potassium) ||
      soilForm.potassium < 40 ||
      soilForm.potassium > 700
    ) {
      setFormError(
        'Please enter valid agronomic values: pH (3.5–10), OC (0.05–2.5%), N (40–700), P (2–120), K (40–700).'
      );
      return;
    }
    setFormError(null);
    setActiveQuery({
      districtId,
      cropId,
      season,
      soil: { ...soilForm, districtId },
    });
  };

  const selectedDistrict =
    MP_DISTRICTS.find((d) => d.id === activeQuery.districtId) ?? MP_DISTRICTS[0];
  const selectedCrop = CROP_PROFILES.find((c) => c.id === activeQuery.cropId) ?? CROP_PROFILES[0];

  const insight = generateExplainableCropInsight({
    district: selectedDistrict,
    crop: selectedCrop,
    season: activeQuery.season,
    soil: activeQuery.soil,
  });

  const factorChartData = insight.factors.map((f) => ({
    name: f.factor,
    weight: f.impactScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
            AI Crop Insights (Transparent Demo Engine)
          </h1>
          <p className="mt-1 text-sm text-[#476053]">
            Evaluate district, seasonal, and soil-level crop suitability with visible rule weights and explicit data boundaries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncFromSoilModule}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFE0D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#11422B] hover:bg-[#EFF6F1] self-start sm:self-auto whitespace-nowrap"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Load Soil Analyzer Values
        </button>
      </div>

      <DemoNotice
        title="TRANSPARENT DEMO LOGIC — NOT A LIVE ML PREDICTION"
        description="Insights are computed client-side using deterministic agronomic rules and Madhya Pradesh crop benchmarks until a verified, field-calibrated ML model is connected."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Input Panel */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-4 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)] space-y-4 self-start"
        >
          <div className="border-b border-[#EDF3EE] pb-3">
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Scenario Parameters
            </h2>
            <p className="text-xs text-[#52705F]">Configure MP district, crop, season, and soil inputs</p>
          </div>

          <div>
            <label htmlFor="ai-district" className="block text-xs font-medium text-[#2D4738]">
              District (Madhya Pradesh)
            </label>
            <select
              id="ai-district"
              value={districtId}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-3 py-2 text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
            >
              {MP_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.agroZone}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <label htmlFor="ai-crop" className="block text-xs font-medium text-[#2D4738]">
                Target Crop
              </label>
              <select
                id="ai-crop"
                value={cropId}
                onChange={(e) => handleCropChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-3 py-2 text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              >
                {CROP_PROFILES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ai-season" className="block text-xs font-medium text-[#2D4738]">
                Planned Season
              </label>
              <select
                id="ai-season"
                value={season}
                onChange={(e) => setSeason(e.target.value as CropSeason)}
                className="mt-1.5 w-full rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-3 py-2 text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              >
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
              </select>
            </div>
          </div>

          <div className="border-t border-[#EDF3EE] pt-3">
            <div className="text-xs font-semibold text-[#112419] mb-2.5">Soil Nutrient Inputs</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-ph" className="block text-[11px] font-medium text-[#52705F]">
                  Soil pH
                </label>
                <input
                  id="ai-ph"
                  type="number"
                  step="0.1"
                  value={soilForm.ph}
                  onChange={(e) => setSoilForm({ ...soilForm, ph: parseFloat(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#D4E3D8] px-2.5 py-1.5 font-mono text-xs text-[#112419] focus:border-[#145335] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ai-oc" className="block text-[11px] font-medium text-[#52705F]">
                  Organic Carbon (%)
                </label>
                <input
                  id="ai-oc"
                  type="number"
                  step="0.01"
                  value={soilForm.organicCarbon}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, organicCarbon: parseFloat(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D4E3D8] px-2.5 py-1.5 font-mono text-xs text-[#112419] focus:border-[#145335] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ai-n" className="block text-[11px] font-medium text-[#52705F]">
                  Nitrogen (kg/ha)
                </label>
                <input
                  id="ai-n"
                  type="number"
                  value={soilForm.nitrogen}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, nitrogen: parseFloat(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D4E3D8] px-2.5 py-1.5 font-mono text-xs text-[#112419] focus:border-[#145335] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ai-p" className="block text-[11px] font-medium text-[#52705F]">
                  Phosphorus (kg/ha)
                </label>
                <input
                  id="ai-p"
                  type="number"
                  value={soilForm.phosphorus}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, phosphorus: parseFloat(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D4E3D8] px-2.5 py-1.5 font-mono text-xs text-[#112419] focus:border-[#145335] focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label htmlFor="ai-k" className="block text-[11px] font-medium text-[#52705F]">
                  Potassium (kg/ha)
                </label>
                <input
                  id="ai-k"
                  type="number"
                  value={soilForm.potassium}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, potassium: parseFloat(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D4E3D8] px-2.5 py-1.5 font-mono text-xs text-[#112419] focus:border-[#145335] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {formError && <p className="text-xs text-[#B91C1C]">{formError}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#145335] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F28] transition-colors"
          >
            Generate Explainable Insight (Demo)
          </button>
        </form>

        {/* Right Explainability Output Panel */}
        <div className="xl:col-span-8 space-y-6">
          {/* Top Verdict & Crop Reference Card */}
          <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EDF3EE] pb-4">
              <div>
                <div className="text-xs text-[#52705F]">
                  {selectedDistrict.name} ({selectedDistrict.agroZone}) · {activeQuery.season} Season
                </div>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#112419]">
                  {selectedCrop.name}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                {insight.suitabilityLabel.startsWith('Suitable') ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" />
                    {insight.suitabilityLabel}
                  </span>
                ) : insight.suitabilityLabel.startsWith('Moderately') ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309]">
                    <AlertTriangle className="h-4 w-4" />
                    {insight.suitabilityLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B91C1C]">
                    <AlertCircle className="h-4 w-4" />
                    {insight.suitabilityLabel}
                  </span>
                )}
              </div>
            </div>

            {/* Crop Reference Metadata */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-lg bg-[#F7FBF8] p-3 border border-[#E5EFE7]">
                <div className="text-[11px] text-[#52705F]">Sowing Window &amp; Duration</div>
                <div className="mt-1 font-semibold text-[#112419]">{selectedCrop.sowingWindow}</div>
                <div className="text-[11px] text-[#476053]">{selectedCrop.durationDays}</div>
              </div>
              <div className="rounded-lg bg-[#F7FBF8] p-3 border border-[#E5EFE7]">
                <div className="text-[11px] text-[#52705F]">Water &amp; Soil Target</div>
                <div className="mt-1 font-mono font-semibold text-[#112419] tabular-nums">
                  {selectedCrop.waterReqMm} mm · pH {selectedCrop.optimalPh[0]}–{selectedCrop.optimalPh[1]}
                </div>
                <div className="text-[11px] text-[#476053]">{selectedCrop.localName}</div>
              </div>
              <div className="rounded-lg bg-[#F7FBF8] p-3 border border-[#E5EFE7]">
                <div className="text-[11px] text-[#52705F]">Critical Growth Stage</div>
                <div className="mt-1 font-semibold text-[#112419]">{selectedCrop.criticalStage}</div>
                <div className="text-[11px] text-[#476053]">
                  Demo Rule Index: <span className="font-mono font-semibold">{insight.compositeIndex}/100</span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#476053]">{selectedCrop.summary}</p>
          </div>

          {/* Soil-Based Observations & Explainable Recommendations */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
              <h3 className="font-display text-sm font-semibold text-[#112419]">
                Soil-Based Observations
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#3A5445]">
                {insight.soilObservations.map((obs, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]" />
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
              <h3 className="font-display text-sm font-semibold text-[#112419]">
                Explainable Recommendations (Demo)
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#3A5445]">
                {insight.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#145335]" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Factors Influencing Recommendation */}
          <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
            <h3 className="font-display text-base font-semibold text-[#112419]">
              Factors Influencing the Recommendation (Transparent Rule Weights)
            </h3>
            <p className="text-xs text-[#52705F]">
              Positive bars strengthen suitability; negative bars indicate risk or nutrient mismatch
            </p>

            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={factorChartData}
                    margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" horizontal={false} />
                    <XAxis type="number" domain={[-25, 25]} tick={{ fontSize: 11, fill: '#476053' }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      tick={{ fontSize: 10.5, fill: '#2D4738' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #DCE8DF',
                        fontSize: '12px',
                      }}
                      formatter={(val) => {
                        const num = Number(val ?? 0);
                        return [`${num > 0 ? '+' : ''}${num} pts`, 'Rule Weight'];
                      }}
                    />
                    <ReferenceLine x={0} stroke="#688072" />
                    <Bar dataKey="weight" barSize={16} radius={[3, 3, 3, 3]}>
                      {factorChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.weight >= 0 ? '#059669' : '#B91C1C'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-6 divide-y divide-[#EDF3EE] text-xs">
                {insight.factors.map((f) => (
                  <div key={f.factor} className="py-2">
                    <div className="flex items-center justify-between font-medium text-[#112419]">
                      <span>{f.factor}</span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          f.impactScore >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {f.impactScore >= 0 ? `+${f.impactScore}` : f.impactScore} pts
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#52705F]">{f.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Data Limitations Transparency Panel */}
          <div className="rounded-xl border border-[#DCE8DF] bg-[#F8FCF9] p-5">
            <h3 className="font-display text-sm font-semibold text-[#112419]">
              Data Limitations &amp; Scope Boundaries
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#476053]">
              {insight.limitations.map((lim, idx) => (
                <li key={idx}>• {lim}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
