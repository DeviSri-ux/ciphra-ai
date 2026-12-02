"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, FileSpreadsheet, Play } from "lucide-react";
import { ResearchPulseChartIcon, SculptedIconBadge } from "@/components/SculptedIcons";
import { apiRunBenchmark, getBenchmarkExportUrl } from "@/lib/api";
import type { BenchmarkRunResponse, PreTapUserSession } from "@/lib/types";

interface BenchmarkViewProps {
  session: PreTapUserSession;
  initialBenchmark: BenchmarkRunResponse | null;
  onBenchmarkComplete: (run: BenchmarkRunResponse) => void;
}

export function BenchmarkView({
  session,
  initialBenchmark,
  onBenchmarkComplete,
}: BenchmarkViewProps) {
  const [run, setRun] = useState<BenchmarkRunResponse | null>(initialBenchmark);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await apiRunBenchmark(session);
      setRun(res);
      onBenchmarkComplete(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run 1,000-sample benchmark.");
    } finally {
      setRunning(false);
    }
  };

  const chartData =
    run?.model_metrics.map((m) => ({
      name: m.model_name.replace(" (Ours)", ""),
      Accuracy: m.accuracy,
      "F1-Score": m.f1_score,
      FPR: m.fpr,
    })) ?? [];

  const ablationChartData =
    run?.ablation_study.map((a) => ({
      variant: a.variant.replace("w/o ", "- "),
      "F1-Score": a.f1_score,
      FPR: a.fpr,
    })) ?? [];

  return (
    <div className="space-y-5">
      <motion.div whileHover={{ y: -2 }} className="tactile-card rounded-3xl p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <SculptedIconBadge tone="teal">
              <ResearchPulseChartIcon className="h-6 w-6" />
            </SculptedIconBadge>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A]">
                IEEE Section VI Research Benchmark (N = 1,000)
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                250 C0 Official Gov/Bank + 250 C1 Benign Collab/College + 250 C2 Zero-Day/.gov Spoofs + 150 C3 UPI Intents + 100 C3 Payment Receipts.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="tactile-btn-primary inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            <span>{running ? "Executing 1,000 Samples..." : "Run 1,000-Sample IEEE Evaluation"}</span>
          </button>
        </div>

        {run && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3 py-1 font-mono-tech font-bold text-[#0F766E]">
                Ciphra F1: {run.summary_highlights.pretap_f1}%
              </span>
              <span className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-mono-tech font-bold text-[#059669]">
                FPR: {run.summary_highlights.pretap_fpr}%
              </span>
              <span className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono-tech font-bold text-[#0F172A]">
                Mean CPU: {run.summary_highlights.pretap_latency_ms} ms
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={getBenchmarkExportUrl("csv")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#059669]" />
                <span>Export CSV</span>
              </a>
              <a
                href={getBenchmarkExportUrl("png", "comparison")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC]"
              >
                <Download className="h-3.5 w-3.5 text-[#0D9488]" />
                <span>300-DPI Comparison PNG</span>
              </a>
              <a
                href={getBenchmarkExportUrl("png", "ablation")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC]"
              >
                <Download className="h-3.5 w-3.5 text-[#4F46E5]" />
                <span>300-DPI Ablation PNG</span>
              </a>
              <a
                href={getBenchmarkExportUrl("png", "latency_fpr")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC]"
              >
                <Download className="h-3.5 w-3.5 text-[#E11D48]" />
                <span>300-DPI Latency/FPR PNG</span>
              </a>
            </div>
          </div>
        )}
      </motion.div>

      {error && (
        <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-semibold text-[#9F1239]">
          {error}
        </div>
      )}

      {!run ? (
        <div className="tactile-card rounded-3xl border-dashed p-10 text-center">
          <div className="flex justify-center">
            <SculptedIconBadge tone="teal">
              <ResearchPulseChartIcon className="h-6 w-6" />
            </SculptedIconBadge>
          </div>
          <h3 className="mt-3 text-sm font-extrabold text-[#0F172A]">
            No Benchmark Executed Yet
          </h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Click <strong>Run 1,000-Sample IEEE Evaluation</strong> above to execute real CPU measurements across Ciphra Tri-Fusion and 3 baseline detectors.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="tactile-card rounded-3xl p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Ciphra Tri-Fusion vs. Baselines (%)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Higher Accuracy/F1 and lower False-Positive Rate (FPR) indicate stronger zero-day resilience.
              </p>
              <div className="mt-4 w-full">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#334155" }} />
                    <YAxis domain={[0, 105]} tick={{ fontSize: 11, fill: "#334155" }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="Accuracy" fill="#0D9488" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="F1-Score" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="FPR" fill="#E11D48" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="tactile-card rounded-3xl p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Component Ablation Study (%)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Impact of removing right-anchored eTLD+1, redirect unrolling, C0/C1 disambiguation, or JPEG ELA.
              </p>
              <div className="mt-4 w-full">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={ablationChartData} margin={{ top: 10, right: 12, left: -12, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="variant" tick={{ fontSize: 9, fill: "#334155" }} />
                    <YAxis domain={[0, 105]} tick={{ fontSize: 11, fill: "#334155" }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="F1-Score" fill="#0D9488" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="FPR" fill="#D97706" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="tactile-card rounded-3xl p-4 sm:p-5">
            <h3 className="text-sm font-extrabold text-[#0F172A] mb-3">
              Table I • Multi-Modal Detection Performance (N = {run.total_samples})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="px-3 py-2.5">Model</th>
                    <th className="px-3 py-2.5">Accuracy</th>
                    <th className="px-3 py-2.5">Precision</th>
                    <th className="px-3 py-2.5">Recall</th>
                    <th className="px-3 py-2.5">F1-Score</th>
                    <th className="px-3 py-2.5">FPR</th>
                    <th className="px-3 py-2.5">Mean Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {run.model_metrics.map((m, idx) => (
                    <tr key={m.model_name} className={idx === 0 ? "bg-[#F0FDFA]/70 font-bold" : ""}>
                      <td className="px-3 py-2.5 text-[#0F172A]">{m.model_name}</td>
                      <td className="px-3 py-2.5 font-mono-tech">{m.accuracy.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech">{m.precision.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech">{m.recall.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech text-[#0D9488]">{m.f1_score.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech text-[#E11D48]">{m.fpr.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech">{m.mean_latency_ms.toFixed(3)} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="tactile-card rounded-3xl p-4 sm:p-5">
            <h3 className="text-sm font-extrabold text-[#0F172A] mb-3">
              Table II • Tri-Fusion Component Ablation Study
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="px-3 py-2.5">Configuration</th>
                    <th className="px-3 py-2.5">Accuracy</th>
                    <th className="px-3 py-2.5">F1-Score</th>
                    <th className="px-3 py-2.5">FPR</th>
                    <th className="px-3 py-2.5">Delta F1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {run.ablation_study.map((a, idx) => (
                    <tr key={a.variant} className={idx === 0 ? "bg-[#ECFDF5]/50 font-bold" : ""}>
                      <td className="px-3 py-2.5 text-[#0F172A]">{a.variant}</td>
                      <td className="px-3 py-2.5 font-mono-tech">{a.accuracy.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech text-[#0D9488]">{a.f1_score.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech">{a.fpr.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 font-mono-tech text-[#475569]">
                        {a.delta_f1 === 0 ? "Baseline (Full)" : `${a.delta_f1.toFixed(2)}%`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
