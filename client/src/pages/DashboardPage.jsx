import { AlertTriangle, FileText, LineChart, PlusCircle, Stethoscope } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/client";
import Disclaimer from "../components/Disclaimer.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Spinner from "../components/Spinner.jsx";
import { abnormalCount, formatDate, getErrorMessage, statusClass } from "../utils/format";

export default function DashboardPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const { data } = await api.get("/reports");
        setReports(data.reports);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  const latest = reports[0];
  const totalAbnormal = useMemo(
    () => reports.reduce((sum, report) => sum + abnormalCount(report), 0),
    [reports]
  );

  if (loading) return <Spinner label="Loading dashboard" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Health workspace
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Review extracted markers, AI summaries, and abnormal trends from your reports.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <PlusCircle className="h-4 w-4" />
          Upload report
        </Link>
      </div>

      <Disclaimer />

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard icon={FileText} label="Uploaded reports" value={reports.length} />
        <StatCard icon={AlertTriangle} label="Abnormal markers" value={totalAbnormal} />
        <StatCard
          icon={Stethoscope}
          label="Doctor recommended"
          value={reports.filter((report) => report.doctorRecommended).length}
        />
      </section>

      {reports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports uploaded yet"
          body="Upload a blood test or medical report PDF to extract values and build your first health summary."
          action={
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <PlusCircle className="h-4 w-4" />
              Upload first report
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-950">Recent reports</h2>
              <Link to="/trends" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                <LineChart className="h-4 w-4" />
                View trends
              </Link>
            </div>
            <div className="space-y-3">
              {reports.map((report) => (
                <Link
                  key={report._id}
                  to={`/reports/${report._id}`}
                  className="block rounded-lg border border-slate-200 p-4 transition hover:border-teal-200 hover:bg-teal-50/40"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <div>
                      <p className="font-semibold text-slate-950">{report.originalFileName}</p>
                      <p className="text-sm text-slate-500">{formatDate(report.reportDate || report.createdAt)}</p>
                    </div>
                    <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {report.extractedTests.length} tests
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {report.extractedTests.slice(0, 5).map((test) => (
                      <span
                        key={`${report._id}-${test.name}`}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(test.status)}`}
                      >
                        {test.name}: {test.status}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold text-slate-950">Latest health summary</h2>
            {latest ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm leading-6 text-slate-700">{latest.overallSummary}</p>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-950">
                    {abnormalCount(latest)} abnormal marker{abnormalCount(latest) === 1 ? "" : "s"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {latest.doctorRecommended
                      ? "AI suggests reviewing this report with a doctor."
                      : "No urgent review flag from the AI summary."}
                  </p>
                </div>
                {latest.importantWarnings?.length ? (
                  <ul className="space-y-2">
                    {latest.importantWarnings.map((warning) => (
                      <li key={warning} className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                        {warning}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold text-slate-950">{value}</p>
        </div>
      </div>
    </div>
  );
}

