import { Search } from "lucide-react";
import { useMemo, useState } from "react";

type Row = Record<string, string | number>;

export function DataTable({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string>(Object.keys(rows[0] ?? {})[0] ?? "");

  const columns = Object.keys(rows[0] ?? {});
  const filtered = useMemo(() => {
    return rows
      .filter((row) => Object.values(row).join(" ").toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? "")));
  }, [query, rows, sortKey]);

  return (
    <div>
      <label className="mb-3 flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2">
        <Search size={16} className="text-slate-400" aria-hidden="true" />
        <span className="sr-only">Search table</span>
        <input
          className="w-full border-0 bg-transparent text-sm outline-none"
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-surface text-left text-xs uppercase text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="px-4 py-3">
                  <button className="font-semibold capitalize" onClick={() => setSortKey(column)}>
                    {column}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.map((row, index) => (
              <tr key={index} className="hover:bg-slate-50">
                {columns.map((column) => (
                  <td key={column} className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {row[column]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-500">{filtered.length} records shown</p>
    </div>
  );
}
