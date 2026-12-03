import React, { useState } from "react";
import { MoreHorizontal } from "lucide-react";

export function StudentRowActions({ actions }) {
  const [expanded, setExpanded] = useState(false);
  const [primary, ...others] = actions.filter(Boolean);

  function actionButton({ label, icon: Icon, run, danger }) {
    return (
      <button
        key={label}
        type="button"
        title={label}
        onClick={() => { setExpanded(false); run(); }}
        className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-2 text-xs font-semibold md:min-h-9 ${danger ? "text-rose-700 hover:bg-rose-50" : "text-teal-800 hover:bg-teal-50"}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="md:sr-only">{label}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-col items-start md:flex-row md:items-center md:justify-center">
      {actionButton(primary)}
      {others.length > 0 && (
        <>
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-slate-700 md:hidden">
            <MoreHorizontal className="h-4 w-4" /> المزيد
          </button>
          <div className={`${expanded ? "flex" : "hidden"} flex-col items-start md:flex md:flex-row`}>
            {others.map(actionButton)}
          </div>
        </>
      )}
    </div>
  );
}
