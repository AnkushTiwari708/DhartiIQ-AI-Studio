import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';
import { CheckCircle2, AlertTriangle, AlertCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { MP_DISTRICTS } from '../../data/mpDistricts';
import { PageId, SoilInput } from '../../types/agriculture';
import { evaluateSoilProfile } from '../../utils/agronomyLogic';
import { DemoNotice } from '../shared/DemoNotice';

interface SoilIntelligencePageProps {
  soilProfile: SoilInput;
  onUpdateSoilProfile: (next: SoilInput) => void;
  onNavigate: (page: PageId) => void;
}

interface FormErrors {
  ph?: string;
  organicCarbon?: string;
  nitrogen?: string;
  phosphorus?: string;
  potassium?: string;
}

export function SoilIntelligencePage({
  soilProfile,
  onUpdateSoilProfile,
  onNavigate,
}: SoilIntelligencePageProps) {
  const [draft, setDraft] = useState<SoilInput>(soilProfile);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedProfile, setSubmittedProfile] = useState<SoilInput>(soilProfile);

  useEffect(() => {
    setDraft(soilProfile);
    setSubmittedProfile(soilProfile);
  }, [soilProfile]);

  const activeDistrict =
    MP_DISTRICTS.find((d) => d.id === submittedProfile.districtId) ?? MP_DISTRICTS[0];
  const draftDistrict = MP_DISTRICTS.find((d) => d.id === draft.districtId) ?? MP_DISTRICTS[0];

  const validate = (values: SoilInput): FormErrors => {
    const next: FormErrors = {};
    if (Number.isNaN(values.ph) || values.ph < 3.5 || values.ph > 10.0) {
      next.ph = 'Soil pH must be between 3.5 and 10.0.';
    }
    if (
      Number.isNaN(values.organicCarbon) ||
      values.organicCarbon < 0.05 ||
      values.organicCarbon > 2.5
    ) {
      next.organicCarbon = 'Organic Carbon must be between 0.05% and 2.50%.';
    }
    if (Number.isNaN(values.nitrogen) || values.nitrogen < 40 || values.nitrogen > 700) {
      next.nitrogen = 'Nitrogen must be between 40 and 700 kg/ha.';
    }
    if (Number.isNaN(values.phosphorus) || values.phosphorus < 2 || values.phosphorus > 120) {
      next.phosphorus = 'Phosphorus must be between 2 and 120 kg/ha.';
    }
    if (Number.isNaN(values.potassium) || values.potassium < 40 || values.potassium > 700) {
      next.potassium = 'Potassium must be between 40 and 700 kg/ha.';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmittedProfile(draft);
      onUpdateSoilProfile(draft);
    }
  };

  const handleLoadDistrictPreset = (districtId: string) => {
    const dist = MP_DISTRICTS.find((d) => d.id === districtId);
    if (!dist) return;
    const preset = { ...dist.demoBaselineSoil };
    setDraft(preset);
    setErrors({});
    setSubmittedProfile(preset);
    onUpdateSoilProfile(preset);
  };

  const analysis = evaluateSoilProfile(submittedProfile);

  const barChartData = analysis.evaluations.map((ev) => ({
    parameter: ev.label.replace('Available ', ''),
    indexPct: ev.percentOfOptimal,
    targetPct: 100,
    actualDisplay: `${ev.value} ${ev.unit}`,
  }));

  const radarData = analysis.evaluations.map((ev) => ({
    metric: ev.key === 'organicCarbon' ? 'Org. Carbon' : ev.label.replace('Available ', ''),
    Current: Math.min(120, ev.percentOfOptimal),
    BalancedRef: 100,
  }));

  const renderRatingBadge = (rating: string) => {
    if (rating === 'Optimal' || rating === 'High') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {rating}
        </span>
      );
    }
    if (rating === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]">
          <AlertTriangle className="h-3.5 w-3.5" />
          {rating}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C]">
        <AlertCircle className="h-3.5 w-3.5" />
        {rating}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
            Soil Intelligence (Demo Analyzer)
          </h1>
          <p className="mt-1 text-sm text-[#476053]">
            Evaluate soil pH, Organic Carbon, and NPK balance against ICAR Soil Health Card agronomic ranges.
          </p>
        </div>
        <button
          onClick={() => onNavigate('ai-insights')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#145335] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F28] transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          Send Profile to AI Crop Insights
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <DemoNotice
        title="DEMO SOIL EVALUATION MODEL"
        description="Sample baselines and interactive results below are demonstration models aligned to general Madhya Pradesh soil benchmarks. They do not represent an actual laboratory report for a specific farm."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Input Form Panel */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="xl:col-span-4 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)] space-y-4 self-start"
        >
          <div className="flex items-center justify-between border-b border-[#EDF3EE] pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#112419]">
                Soil Parameters Input
              </h2>
              <p className="text-xs text-[#52705F]">Select an MP district or adjust lab values</p>
            </div>
            <button
              type="button"
              onClick={() => handleLoadDistrictPreset(draft.districtId)}
              className="inline-flex items-center gap-1 rounded-md border border-[#D4E3D8] px-2.5 py-1 text-[11px] font-medium text-[#2D4738] hover:bg-[#EFF6F1]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Preset
            </button>
          </div>

          <div>
            <label htmlFor="soil-district" className="block text-xs font-medium text-[#2D4738]">
              Madhya Pradesh District
            </label>
            <select
              id="soil-district"
              value={draft.districtId}
              onChange={(e) => handleLoadDistrictPreset(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-3 py-2 text-sm text-[#112419] focus:border-[#145335] focus:bg-white focus:outline-none"
            >
              {MP_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.agroZone})
                </option>
              ))}
            </select>
            <div className="mt-1 text-[11px] text-[#52705F]">
              Typical zone soil: {draftDistrict.dominantSoil}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="soil-ph" className="text-xs font-medium text-[#2D4738]">
                  Soil pH (3.5 – 10.0)
                </label>
                <span className="font-mono text-xs text-[#52705F] tabular-nums">{draft.ph}</span>
              </div>
              <input
                id="soil-ph"
                type="number"
                step="0.1"
                min="3.5"
                max="10"
                value={draft.ph}
                onChange={(e) => setDraft({ ...draft, ph: parseFloat(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4E3D8] bg-white px-3 py-2 font-mono text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              />
              {errors.ph && <p className="mt-1 text-[11px] text-[#B91C1C]">{errors.ph}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="soil-oc" className="text-xs font-medium text-[#2D4738]">
                  Organic Carbon (%)
                </label>
                <span className="font-mono text-xs text-[#52705F] tabular-nums">
                  {draft.organicCarbon}%
                </span>
              </div>
              <input
                id="soil-oc"
                type="number"
                step="0.01"
                min="0.05"
                max="2.5"
                value={draft.organicCarbon}
                onChange={(e) => setDraft({ ...draft, organicCarbon: parseFloat(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4E3D8] bg-white px-3 py-2 font-mono text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              />
              {errors.organicCarbon && (
                <p className="mt-1 text-[11px] text-[#B91C1C]">{errors.organicCarbon}</p>
              )}
            </div>

            <div>
              <label htmlFor="soil-n" className="block text-xs font-medium text-[#2D4738]">
                Available Nitrogen — N (kg/ha)
              </label>
              <input
                id="soil-n"
                type="number"
                step="1"
                value={draft.nitrogen}
                onChange={(e) => setDraft({ ...draft, nitrogen: parseFloat(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4E3D8] bg-white px-3 py-2 font-mono text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              />
              {errors.nitrogen && <p className="mt-1 text-[11px] text-[#B91C1C]">{errors.nitrogen}</p>}
            </div>

            <div>
              <label htmlFor="soil-p" className="block text-xs font-medium text-[#2D4738]">
                Available Phosphorus — P (kg/ha)
              </label>
              <input
                id="soil-p"
                type="number"
                step="1"
                value={draft.phosphorus}
                onChange={(e) => setDraft({ ...draft, phosphorus: parseFloat(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4E3D8] bg-white px-3 py-2 font-mono text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              />
              {errors.phosphorus && (
                <p className="mt-1 text-[11px] text-[#B91C1C]">{errors.phosphorus}</p>
              )}
            </div>

            <div>
              <label htmlFor="soil-k" className="block text-xs font-medium text-[#2D4738]">
                Available Potassium — K (kg/ha)
              </label>
              <input
                id="soil-k"
                type="number"
                step="1"
                value={draft.potassium}
                onChange={(e) => setDraft({ ...draft, potassium: parseFloat(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4E3D8] bg-white px-3 py-2 font-mono text-sm text-[#112419] focus:border-[#145335] focus:outline-none"
              />
              {errors.potassium && <p className="mt-1 text-[11px] text-[#B91C1C]">{errors.potassium}</p>}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#145335] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F28] transition-colors"
          >
            Run Soil Evaluation (Demo)
          </button>
        </form>

        {/* Results & Visualizations */}
        <div className="xl:col-span-8 space-y-6">
          {/* Soil Parameter Summary Table */}
          <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#EDF3EE] pb-3.5">
              <div>
                <h2 className="font-display text-base font-semibold text-[#112419]">
                  Soil Parameter Summary — {activeDistrict.name} (DEMO)
                </h2>
                <p className="text-xs text-[#52705F]">
                  {activeDistrict.agroZone} · {activeDistrict.dominantSoil}
                </p>
              </div>
              <div className="text-xs font-semibold text-[#145335]">
                Assessment: {analysis.overallStatus}
              </div>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E7EFE9] text-[#52705F]">
                    <th className="py-2.5 pr-4 font-medium">Parameter</th>
                    <th className="py-2.5 px-3 text-right font-medium">Entered Value</th>
                    <th className="py-2.5 px-3 font-medium">ICAR Optimal Band</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 pl-3 font-medium">Agronomic Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F5F1]">
                  {analysis.evaluations.map((ev) => (
                    <tr key={ev.key} className="hover:bg-[#F9FCFA]">
                      <td className="py-3 pr-4 font-medium text-[#112419] whitespace-nowrap">
                        {ev.label}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-[#112419] tabular-nums whitespace-nowrap">
                        {ev.value} {ev.unit}
                      </td>
                      <td className="py-3 px-3 font-mono text-[#476053] whitespace-nowrap">
                        {ev.optimalRange}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">{renderRatingBadge(ev.rating)}</td>
                      <td className="py-3 pl-3 text-[#476053] min-w-[200px]">{ev.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Nutrient Status Visualizations */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
              <h3 className="font-display text-sm font-semibold text-[#112419]">
                Nutrient Balance vs 100% Optimal Target (Demo)
              </h3>
              <p className="text-xs text-[#52705F]">Relative sufficiency index (%)</p>
              <div className="mt-3 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                    <XAxis dataKey="parameter" tick={{ fontSize: 10, fill: '#476053' }} />
                    <YAxis domain={[0, 130]} unit="%" tick={{ fontSize: 11, fill: '#476053' }} width={46} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #DCE8DF',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [`${Number(value ?? 0)}% of optimal benchmark`, 'Sufficiency']}
                    />
                    <ReferenceLine y={100} stroke="#145335" strokeDasharray="4 4" />
                    <Bar dataKey="indexPct" name="Entered Index %" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
              <h3 className="font-display text-sm font-semibold text-[#112419]">
                Multi-Parameter Balance Footprint (Demo)
              </h3>
              <p className="text-xs text-[#52705F]">Current input vs 100% balanced reference</p>
              <div className="mt-3 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#DCE8DF" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: '#2D4738' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 120]} tick={{ fontSize: 9, fill: '#688072' }} />
                    <Radar
                      name="Balanced Target"
                      dataKey="BalancedRef"
                      stroke="#9DB3A4"
                      fill="#9DB3A4"
                      fillOpacity={0.18}
                    />
                    <Radar
                      name="Entered Soil"
                      dataKey="Current"
                      stroke="#145335"
                      fill="#10B981"
                      fillOpacity={0.28}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Soil Health Interpretation & Suggestions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
              <h3 className="font-display text-sm font-semibold text-[#112419]">
                Soil Health Interpretation (Demo)
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#3A5445]">{analysis.interpretation}</p>
            </div>

            <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
              <h3 className="font-display text-sm font-semibold text-[#112419]">
                Agronomic Improvement Suggestions (Demo)
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#3A5445]">
                {analysis.suggestions.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#145335]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
