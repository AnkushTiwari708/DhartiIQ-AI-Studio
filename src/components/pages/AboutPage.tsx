import { ArrowRight } from 'lucide-react';
import { AGRO_ZONES_SUMMARY } from '../../data/mpDistricts';
import { PageId } from '../../types/agriculture';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
          About DhartiIQ
        </h1>
        <p className="mt-1 text-sm text-[#476053]">
          Smart Insight, for Better Farming — Built for Madhya Pradesh&rsquo;s diverse agro-climatic landscape.
        </p>
      </div>

      {/* Editorial Hero Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch rounded-xl border border-[#DCE8DF] bg-white overflow-hidden shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-[#145335]">
              Regional Intelligence · Madhya Pradesh, India
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#112419] leading-snug">
              Bridging Soil Science, Rainfall Patterns, and Explainable Crop Decisions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#476053]">
              Madhya Pradesh is India&rsquo;s heartland for Soybean, Chickpea (Chana), and Sharbati
              Wheat, spanning basaltic black cotton soils (Vertisols) in Malwa, deep alluvial plains
              in the Narmada valley, and red-yellow sandy loams in Balaghat. DhartiIQ unifies these
              regional dimensions into an interactive, transparent analytical workspace.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('soil')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#145335] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0F3F28] transition-colors"
            >
              Launch Soil Analyzer
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onNavigate('datasets')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#CFE0D4] bg-white px-4 py-2.5 text-xs font-semibold text-[#11422B] hover:bg-[#EFF6F1] transition-colors"
            >
              Inspect Dataset Catalog
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[240px] bg-[#E5EFE7]">
          <img
            src="/src/assets/images/mp_farmland_aerial_1796973021042.jpg"
            alt="Aerial view of green soybean and wheat agricultural fields in the Malwa Plateau of Madhya Pradesh"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-white">
            <div className="text-xs font-medium">Malwa &amp; Vindhya Cropping Belt</div>
            <div className="text-[11px] text-white/80">
              Editorial visual representation · Madhya Pradesh agricultural landscape
            </div>
          </div>
        </div>
      </div>

      {/* 3 Core Design Principles */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="font-mono text-xs font-semibold text-[#145335]">01. Transparency First</div>
          <h3 className="mt-1.5 font-display text-base font-semibold text-[#112419]">
            Honest Demo Boundaries
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#476053]">
            Every demonstration baseline, synthetic rainfall series, rule-based crop score, and simulated
            MLOps pipeline run is explicitly marked so technical reviewers never mistake MVP samples for
            unverified live farm telemetry.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="font-mono text-xs font-semibold text-[#145335]">02. Explainable AI</div>
          <h3 className="mt-1.5 font-display text-base font-semibold text-[#112419]">
            Visible Agronomic Weights
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#476053]">
            Rather than opaque black-box scores, AI Crop Insights surfaces exact positive and negative
            drivers across Season Fit, District Rainfall, Soil pH, Nitrogen, Phosphorus, and Potassium.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="font-mono text-xs font-semibold text-[#145335]">03. Production Path</div>
          <h3 className="mt-1.5 font-display text-base font-semibold text-[#112419]">
            Ready for Live Connectors
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#476053]">
            Schemas align with ICAR Soil Health Card standards, IMD gridded normals, DES crop production
            archives, and NRSC Bhuvan agro-climatic boundaries for clean API integration.
          </p>
        </div>
      </div>

      {/* Agro-Climatic Zones Table */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <h2 className="font-display text-base font-semibold text-[#112419]">
          Sampled Madhya Pradesh Agro-Climatic Zones
        </h2>
        <p className="text-xs text-[#52705F]">
          Regional coverage represented across DhartiIQ&rsquo;s 18 interactive district baselines
        </p>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E7EFE9] text-[#52705F]">
                <th className="py-2.5 pr-4 font-medium">Agro-Climatic Zone</th>
                <th className="py-2.5 px-3 text-right font-medium">Sampled Districts</th>
                <th className="py-2.5 px-3 font-medium">Dominant Soil Classification</th>
                <th className="py-2.5 pl-3 text-right font-medium">Typical Annual Rainfall</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F5F1]">
              {AGRO_ZONES_SUMMARY.map((z) => (
                <tr key={z.zone} className="hover:bg-[#F9FCFA]">
                  <td className="py-2.5 pr-4 font-semibold text-[#112419] whitespace-nowrap">
                    {z.zone}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#145335]">
                    {z.districts}
                  </td>
                  <td className="py-2.5 px-3 text-[#476053] whitespace-nowrap">{z.primarySoil}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#112419] whitespace-nowrap">
                    {z.rainfallRange}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
