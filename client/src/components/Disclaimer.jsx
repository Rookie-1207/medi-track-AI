import { ShieldAlert } from "lucide-react";
import { disclaimer } from "../utils/format";

export default function Disclaimer() {
  return (
    <div className="flex gap-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
      <p>{disclaimer}</p>
    </div>
  );
}

