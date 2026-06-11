import { FileUp, UploadCloud } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/client";
import Disclaimer from "../components/Disclaimer.jsx";
import { getErrorMessage } from "../utils/format";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Only PDF reports are allowed");
      return;
    }

    if (selected.size > 8 * 1024 * 1024) {
      toast.error("PDF must be 8MB or smaller");
      return;
    }

    setFile(selected);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      toast.error("Choose a PDF report first");
      return;
    }

    const formData = new FormData();
    formData.append("report", file);
    setLoading(true);

    try {
      const { data } = await api.post("/reports/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Report analyzed");
      navigate(`/reports/${data.report._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Analyze</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">Upload report</h1>
        <p className="mt-2 text-sm text-slate-600">
          Upload a text-based blood test or medical report PDF. Scanned reports use OCR fallback when possible.
        </p>
      </div>

      <Disclaimer />

      <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center hover:border-teal-400 hover:bg-teal-50/40">
          <UploadCloud className="h-12 w-12 text-teal-600" />
          <span className="mt-4 text-base font-semibold text-slate-950">
            {file ? file.name : "Choose a medical report PDF"}
          </span>
          <span className="mt-2 text-sm text-slate-500">PDF only, up to 8MB</span>
          <input type="file" accept="application/pdf,.pdf" onChange={handleFile} className="sr-only" />
        </label>

        {file ? (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
            <FileUp className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-sm font-semibold text-slate-950">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Extracting and analyzing..." : "Analyze report"}
        </button>
      </form>
    </div>
  );
}

