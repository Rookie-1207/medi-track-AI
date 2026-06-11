import { BarChart3, LineChart as LineChartIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "react-toastify";
import api from "../api/client";
import EmptyState from "../components/EmptyState.jsx";
import Spinner from "../components/Spinner.jsx";
import { getErrorMessage } from "../utils/format";

export default function TrendsPage() {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTrends = async () => {
      try {
        const { data } = await api.get("/reports/trends");
        setTrends(data.trends);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    loadTrends();
  }, []);

  if (loading) return <Spinner label="Loading trends" />;

  const populated = trends.filter((trend) => trend.points.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Longitudinal view</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">Biomarker trends</h1>
        <p className="mt-2 text-sm text-slate-600">
          Track recurring values across reports for Hemoglobin, WBC, Platelets, Cholesterol, Glucose, Vitamin D, and TSH.
        </p>
      </div>

      {populated.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No trend data yet"
          body="Upload reports containing common biomarkers to build time-series charts."
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {populated.map((trend) => (
            <section key={trend.name} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{trend.name}</h2>
                  <p className="text-sm text-slate-500">
                    {trend.points.length} point{trend.points.length === 1 ? "" : "s"}
                  </p>
                </div>
                <LineChartIcon className="h-5 w-5 text-teal-600" />
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend.points} margin={{ top: 8, right: 18, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#64748b" width={48} />
                    <Tooltip
                      formatter={(value, name, point) => [
                        `${value} ${point.payload.unit || ""}`.trim(),
                        trend.name,
                      ]}
                      labelStyle={{ color: "#0f172a" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#0f766e"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#0f766e" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

