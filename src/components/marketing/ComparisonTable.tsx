import type { ReactNode } from "react";

export type ComparisonRow = {
  feature: string;
  us: boolean | string;
  them: boolean | string;
  note?: string;
};

function Cell({ value }: { value: boolean | string }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center gap-1.5 text-good">
        <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2.5 6.5 5 9l4.5-5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Yes
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex items-center gap-1.5 text-faint">
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 3l6 6M9 3l-6 6" strokeLinecap="round" />
        </svg>
        No
      </span>
    );
  }
  return <span className="text-muted">{value}</span>;
}

export function ComparisonTable({
  competitor,
  rows,
  caption,
}: {
  competitor: string;
  rows: ComparisonRow[];
  caption?: ReactNode;
}) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        {caption && <caption className="px-5 pt-4 text-left text-[13px] text-faint">{caption}</caption>}
        <thead>
          <tr className="border-b border-line text-[13px] uppercase tracking-wide text-faint">
            <th className="px-5 py-3.5 font-medium">Feature</th>
            <th className="px-5 py-3.5 font-medium text-body">Linkagent</th>
            <th className="px-5 py-3.5 font-medium">{competitor}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature} className="border-b border-line/60 last:border-0">
              <td className="px-5 py-3.5 align-top">
                <span className="text-body">{row.feature}</span>
                {row.note && <p className="mt-0.5 text-[12.5px] text-faint">{row.note}</p>}
              </td>
              <td className="px-5 py-3.5 align-top">
                <Cell value={row.us} />
              </td>
              <td className="px-5 py-3.5 align-top">
                <Cell value={row.them} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
