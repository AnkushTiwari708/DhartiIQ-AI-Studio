import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Play, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import {
  DEMO_EXPERIMENT_RUNS,
  DEMO_PIPELINE_STAGES,
  INITIAL_PIPELINE_LOGS,
} from '../../data/mlopsData';
import { PipelineExecutionLog } from '../../types/agriculture';
import { DemoNotice } from '../shared/DemoNotice';

export function MLOpsMonitorPage() {
  const [selectedStageId, setSelectedStageId] = useState<string>(DEMO_PIPELINE_STAGES[0].id);
  const [logFilter, setLogFilter] = useState<'All' | 'Completed' | 'Warning' | 'Failed'>('All');
  const [logs, setLogs] = useState<PipelineExecutionLog[]>(INITIAL_PIPELINE_LOGS);
  const [simulating, setSimulating] = useState(false);

  const selectedStage =
    DEMO_PIPELINE_STAGES.find((s) => s.id === selectedStageId) ?? DEMO_PIPELINE_STAGES[0];

  const filteredLogs = logs.filter((l) => (logFilter === 'All' ? true : l.status === logFilter));

  const experimentChartData = DEMO_EXPERIMENT_RUNS.map((run) => ({
    name: run.modelName.replace('MP-', ''),
    scorePct: Math.round(run.r2OrAccuracy * 100),
    version: run.version,
  }));

  const handleSimulateRun = () => {
    if (simulating) return;
    setSimulating(true);
    setTimeout(() => {
      const now = new Date();
      const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)} IST`;
      const newEntry: PipelineExecutionLog = {
        id: `demo-exec-${Math.floor(110 + Math.random() * 890)}`,
        pipelineName: 'mp_demo_validation_and_scoring',
        trigger: 'Interactive UI Demo Simulation',
        startedAt: timeStr,
        duration: '1m 18s (simulated)',
        status: 'Completed',
        recordsProcessed: 20960,
        notes:
          '[DEMO RUN] Client-side simulated run completed. No external MLflow or CI/CD cluster executed.',
      };
      setLogs((prev) => [newEntry, ...prev]);
      setSimulating(false);
    }, 650);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#112419]">
            MLOps Monitor (Simulated Demo Console)
          </h1>
          <p className="mt-1 text-sm text-[#476053]">
            Inspect data ingestion, validation, simulated training runs, model versioning, and pipeline history.
          </p>
        </div>

        <button
          onClick={handleSimulateRun}
          disabled={simulating}
          className="inline-flex items-center gap-2 rounded-lg bg-[#145335] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F28] disabled:opacity-60 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Play className="h-3.5 w-3.5" />
          {simulating ? 'Simulating Demo Run...' : 'Simulate Pipeline Run (Demo)'}
        </button>
      </div>

      <DemoNotice
        title="SIMULATED MLOPS TELEMETRY (DEMO ONLY)"
        description="All pipeline stages, experiment metrics, model registry tags, and execution logs below are simulated demonstrations. No live MLflow tracking server, CI/CD runner, or cloud model endpoint is connected."
      />

      {/* Top Status Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Data Ingestion &amp; Validation</div>
          <div className="mt-1.5 text-base font-bold text-[#15803D]">Passed (Demo Snapshot)</div>
          <div className="mt-1 text-[11px] text-[#688072]">20,960 synthetic soil rows checked</div>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Active Demo Model Version</div>
          <div className="mt-1.5 font-mono text-base font-bold text-[#112419]">v0.4.2-demo</div>
          <div className="mt-1 text-[11px] text-[#688072]">MP-CropSuitability-Hybrid</div>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Model Evaluation (Simulated)</div>
          <div className="mt-1.5 font-mono text-base font-bold text-[#112419] tabular-nums">
            0.86 Demo F1
          </div>
          <div className="mt-1 text-[11px] text-[#688072]">5-fold agro-zone demo split</div>
        </div>

        <div className="rounded-xl border border-[#DCE8DF] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <div className="text-xs text-[#52705F]">Deployment Status</div>
          <div className="mt-1.5 text-base font-bold text-[#11422B]">Client Rule Bundle (Demo)</div>
          <div className="mt-1 text-[11px] text-[#688072]">External inference endpoint disabled</div>
        </div>
      </div>

      {/* 6-Stage Pipeline Stepper + Stage Inspector */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-[#EDF3EE] pb-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Pipeline Stage Breakdown (Demo)
            </h2>
            <p className="text-xs text-[#52705F]">Select any stage to inspect simulated validation checks</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {DEMO_PIPELINE_STAGES.map((stage) => {
            const isSelected = stage.id === selectedStage.id;
            return (
              <button
                key={stage.id}
                onClick={() => setSelectedStageId(stage.id)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#145335] bg-[#145335] text-white'
                    : 'border-[#DCE8DF] bg-[#F8FCF9] text-[#112419] hover:border-[#9EC4AA]'
                }`}
              >
                <div
                  className={`font-mono text-[11px] ${
                    isSelected ? 'text-[#A7F3D0]' : 'text-[#52705F]'
                  }`}
                >
                  0{stage.order} · {stage.durationSec}s
                </div>
                <div className="mt-1 text-xs font-semibold leading-tight">{stage.name}</div>
                <div
                  className={`mt-1.5 text-[11px] ${
                    isSelected ? 'text-[#CFE8D8]' : 'text-[#15803D]'
                  }`}
                >
                  {stage.status}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-lg border border-[#E5EFE7] bg-[#F7FBF8] p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold text-[#112419]">
              Stage 0{selectedStage.order}: {selectedStage.name}
            </h3>
            <span className="font-mono text-xs text-[#52705F]">
              Simulated Duration: {selectedStage.durationSec}s
            </span>
          </div>
          <p className="mt-1 text-xs text-[#476053]">{selectedStage.summary}</p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {selectedStage.checks.map((chk, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-md bg-white px-3 py-2 border border-[#E5EFE7] text-xs"
              >
                {chk.outcome === 'Pass' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                )}
                <span className="text-[#2D4738]">{chk.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Experiment Tracking Table + Comparison Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <h2 className="font-display text-base font-semibold text-[#112419]">
            Experiment Tracking &amp; Model Registry (Demo)
          </h2>
          <p className="text-xs text-[#52705F]">Simulated benchmark evaluations across candidate models</p>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7EFE9] text-[#52705F]">
                  <th className="py-2.5 pr-3 font-medium">Model &amp; Version</th>
                  <th className="py-2.5 px-3 font-medium">Task</th>
                  <th className="py-2.5 px-3 text-right font-medium">Primary Metric</th>
                  <th className="py-2.5 px-3 text-right font-medium">Secondary</th>
                  <th className="py-2.5 pl-3 font-medium">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5F1]">
                {DEMO_EXPERIMENT_RUNS.map((run) => (
                  <tr key={run.runId} className="hover:bg-[#F9FCFA]">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#112419]">{run.modelName}</div>
                      <div className="font-mono text-[11px] text-[#52705F]">
                        {run.version} · {run.algorithm}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#2D4738] whitespace-nowrap">{run.targetTask}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#11422B] font-semibold whitespace-nowrap">
                      {run.r2OrAccuracy} ({run.metricLabel})
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#476053] whitespace-nowrap">
                      {run.maeOrF1} ({run.secondaryMetricLabel})
                    </td>
                    <td className="py-3 pl-3 text-[#145335] font-medium whitespace-nowrap">
                      {run.stage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
          <h2 className="font-display text-base font-semibold text-[#112419]">
            Simulated Evaluation Benchmark (%)
          </h2>
          <p className="text-xs text-[#52705F]">Normalized F1 / R² score comparison (Demo)</p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={experimentChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EFE9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#476053' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#476053' }} width={44} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE8DF',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`${Number(v ?? 0)}%`, 'Simulated Score']}
                />
                <Bar dataKey="scorePct" name="Demo Score %" fill="#059669" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pipeline Execution History */}
      <div className="rounded-xl border border-[#DCE8DF] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,27,0.04)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EDF3EE] pb-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#112419]">
              Pipeline Execution History (Demo Logs)
            </h2>
            <p className="text-xs text-[#52705F]">Filter simulated runs by outcome</p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F6F2] p-1">
            {(['All', 'Completed', 'Warning', 'Failed'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setLogFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  logFilter === st
                    ? 'bg-white text-[#112419] shadow-sm'
                    : 'text-[#52705F] hover:text-[#112419]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E7EFE9] text-[#52705F]">
                <th className="py-2.5 pr-3 font-medium">Run ID &amp; Pipeline</th>
                <th className="py-2.5 px-3 font-medium">Trigger</th>
                <th className="py-2.5 px-3 font-medium">Started</th>
                <th className="py-2.5 px-3 text-right font-medium">Records</th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 pl-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F5F1]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F9FCFA]">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <div className="font-mono font-semibold text-[#112419]">{log.id}</div>
                    <div className="text-[11px] text-[#52705F]">{log.pipelineName}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[#2D4738] whitespace-nowrap">{log.trigger}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#476053] whitespace-nowrap">
                    {log.startedAt}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#112419]">
                    {log.recordsProcessed.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {log.status === 'Completed' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </span>
                    )}
                    {log.status === 'Warning' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                        <AlertTriangle className="h-3.5 w-3.5" /> Warning
                      </span>
                    )}
                    {log.status === 'Failed' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                        <XCircle className="h-3.5 w-3.5" /> Failed
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pl-3 text-[#476053] min-w-[260px]">{log.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
