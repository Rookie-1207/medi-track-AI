import { ArrowLeft, CalendarDays, FileText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/client";
import Disclaimer from "../components/Disclaimer.jsx";
import Spinner from "../components/Spinner.jsx";
import { abnormalCount, formatDate, getErrorMessage, statusClass } from "../utils/format";

export default function ReportDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadReport = async () => {
      try {
        const { data } = await api.get(`/reports/${id}`);
        setReport(data.report);
      } catch (error) {
        toast.error(getErrorMessage(error));
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    loadReport();
  }, [id, navigate]);

  const handleDelete = async () => {
    const confirmed = window.confirm("Delete this report permanently?");
    if (!confirmed) return;

    setDeleting(true);
    try {
      await api.delete(`/reports/${id}`);
      toast.success("Report deleted");
      navigate("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Spinner label="Loading report" />;
  if (!report) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <Link
            to="/dashboard"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Report details</p>
          <h1 className="mt-1 break-words text-3xl font-bold text-slate-950">
            {report.originalFileName}
          </h1>
          <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {formatDate(report.reportDate || report.createdAt)}
            </span>
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {report.extractedTests.length} extracted tests
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
        >
          <Trash2 className="h-4 w-4" />
          {deleting ? "Deleting..." : "Delete report"}
        </button>
      </div>

      <Disclaimer />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Patient</p>
          <p className="mt-1 text-lg font-bold text-slate-950">{report.patientName || "Not found"}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Abnormal markers</p>
          <p className="mt-1 text-lg font-bold text-slate-950">{abnormalCount(report)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Doctor recommended</p>
          <p className="mt-1 text-lg font-bold text-slate-950">
            {report.doctorRecommended ? "Yes" : "No"}
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-950">AI summary</h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">{report.overallSummary}</p>
        {report.importantWarnings?.length ? (
          <div className="mt-5 space-y-2">
            {report.importantWarnings.map((warning) => (
              <div key={warning} className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {warning}
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-950">Extracted tests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Marker</th>
                <th className="px-5 py-3">Value</th>
                <th className="px-5 py-3">Range</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Explanation</th>
                <th className="px-5 py-3">Suggestion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {report.extractedTests.map((test) => (
                <tr key={`${test.name}-${test.value}`} className="align-top">
                  <td className="px-5 py-4 font-semibold text-slate-950">{test.name}</td>
                  <td className="px-5 py-4 text-slate-700">
                    {test.value} {test.unit}
                  </td>
                  <td className="px-5 py-4 text-slate-700">{test.normalRange || "Not listed"}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(test.status)}`}>
                      {test.status}
                    </span>
                  </td>
                  <td className="max-w-sm px-5 py-4 text-slate-700">{test.simpleExplanation}</td>
                  <td className="max-w-sm px-5 py-4 text-slate-700">{test.suggestion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

