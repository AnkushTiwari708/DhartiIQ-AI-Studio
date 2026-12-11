import { useState, useMemo } from 'react';
import { Search, Eye, Download, X, CheckCircle2, Clock } from 'lucide-react';
import { DATASETS_CATALOG } from '../../data/datasetsCatalog';
import { DatasetEntry } from '../../types/agriculture';
import { DemoNotice } from '../shared/DemoNotice';

export function DatasetExplorerPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | DatasetEntry['category']>('All');
  const [classificationFilter, setClassificationFilter] = useState<
    'All' | DatasetEntry['classification']
  >('All');
  const [previewDataset, setPreviewDataset] = useState<DatasetEntry | null>(DATASETS_CATALOG[0]);

  const filteredDatasets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return DATASETS_CATALOG.filter((ds) => {
      if (categoryFilter !== 'All' && ds.category !== categoryFilter) return false;
      if (classificationFilter !== 'All' && ds.classification !== classificationFilter) return false;
      if (
        q &&
        !ds.name.toLowerCase().includes(q) &&
        !ds.source.toLowerCase().includes(q) &&
        !ds.geography.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [searchTerm, categoryFilter, classificationFilter]);

  const handleDownloadSampleCsv = (ds: DatasetEntry) => {
    const header = ds.columns.join(',');
    const rows = ds.sampleRows.map((row) =>
      ds.columns.map((col) => `"${String(row[col] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${ds.id}_sample.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
          Dataset Explorer
        </h1>
        <p className="mt-1 text-sm text-[#476053]">
          Inspect Madhya Pradesh agricultural datasets, provenance, schema quality, and sample previews.
        </p>
      </div>

      <DemoNotice
        title="REFERENCE CATALOG VS SAMPLE DEMO DATASETS"
        description="DhartiIQ explicitly separates public reference schemas pending live API integration from local Sample Demo Datasets powering interactive charts."
      />

      {/* Search & Filter Toolbar */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#688072]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search dataset name, source, geography..."
              className="h-9 w-full rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] pl-9 pr-3 text-xs text-[#112419] placeholder:text-[#688072] focus:border-[#145335] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#F1F6F2] p-1">
              {(['All', 'Soil', 'Crop', 'Weather', 'Geospatial'] as const).map((cat) => (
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

            <select
              value={classificationFilter}
              onChange={(e) =>
                setClassificationFilter(e.target.value as typeof classificationFilter)
              }
              aria-label="Filter by dataset classification"
              className="rounded-lg border border-[#D4E3D8] bg-[#F8FCF9] px-3 py-1.5 text-xs font-medium text-[#112419] focus:border-[#145335] focus:outline-none"
            >
              <option value="All">All Classifications</option>
              <option value="Sample Demo Dataset">Sample Demo Dataset</option>
              <option value="Reference Catalog">Reference Catalog</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dataset Catalog Table */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="overflow-x-auto">
          {filteredDatasets.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#52705F]">
              No datasets match your search or filter selection.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7EFE9] text-[#52705F]">
                  <th className="py-2.5 pr-4 font-medium">Dataset Name &amp; Source</th>
                  <th className="py-2.5 px-3 font-medium">Geography</th>
                  <th className="py-2.5 px-3 font-medium">Time Period</th>
                  <th className="py-2.5 px-3 text-right font-medium">Records</th>
                  <th className="py-2.5 px-3 font-medium">Classification · Status</th>
                  <th className="py-2.5 px-3 font-medium">Quality</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5F1]">
                {filteredDatasets.map((ds) => {
                  const isPreviewing = previewDataset?.id === ds.id;
                  return (
                    <tr
                      key={ds.id}
                      className={`transition-colors ${
                        isPreviewing ? 'bg-[#F2F9F4]' : 'hover:bg-[#F9FCFA]'
                      }`}
                    >
                      <td className="py-3 pr-4 min-w-[230px]">
                        <div className="font-semibold text-[#112419]">{ds.name}</div>
                        <div className="mt-0.5 text-[11px] text-[#52705F]">{ds.source}</div>
                      </td>
                      <td className="py-3 px-3 text-[#2D4738] whitespace-nowrap">{ds.geography}</td>
                      <td className="py-3 px-3 text-[#476053] whitespace-nowrap">{ds.timePeriod}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#112419]">
                        {ds.recordsCount > 0 ? ds.recordsCount.toLocaleString() : 'Schema only'}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-medium text-[#145335]">{ds.classification}</div>
                        <div className="text-[11px] text-[#52705F] inline-flex items-center gap-1 mt-0.5">
                          {ds.status === 'Pending API' ? (
                            <Clock className="h-3 w-3 text-[#B45309]" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3 text-[#15803D]" />
                          )}
                          {ds.status}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#2D4738] whitespace-nowrap">
                        {ds.qualityStatus}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => setPreviewDataset(ds)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isPreviewing
                              ? 'bg-[#145335] text-white'
                              : 'border border-[#CFE0D4] bg-white text-[#11422B] hover:bg-[#EFF6F1]'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Dataset Preview Panel */}
      {previewDataset && (
        <div className="rounded-xl border border-[#CFE0D4] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#EDF3EE] pb-4">
            <div>
              <div className="text-[11px] font-medium text-[#145335]">
                {previewDataset.classification} · {previewDataset.category} · {previewDataset.qualityStatus}
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold text-[#112419]">
                {previewDataset.name}
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#476053]">
                {previewDataset.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleDownloadSampleCsv(previewDataset)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#145335] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F28] whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Download Sample CSV
              </button>
              <button
                onClick={() => setPreviewDataset(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4E3D8] text-[#476053] hover:bg-[#EFF6F1]"
                aria-label="Close dataset preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7EFE9] bg-[#F7FBF8] text-[#476053]">
                  {previewDataset.columns.map((col) => (
                    <th key={col} className="px-3 py-2 font-mono text-[11px] font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5F1]">
                {previewDataset.sampleRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F9FCFA]">
                    {previewDataset.columns.map((col) => {
                      const val = row[col];
                      const isNum = typeof val === 'number';
                      return (
                        <td
                          key={col}
                          className={`px-3 py-2.5 text-[#112419] whitespace-nowrap ${
                            isNum ? 'font-mono tabular-nums' : ''
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
