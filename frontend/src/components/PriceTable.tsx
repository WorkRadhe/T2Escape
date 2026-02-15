'use client';

export type FeeBreakdownItem = { name: string; amount: number };
export type PriceRow = {
  id?: string;
  product_type: string;
  name: string;
  base_price: number;
  fee_breakdown: FeeBreakdownItem[];
  total: number;
};

type Props = {
  rows: PriceRow[];
  /** Optional: fee type names for header order (e.g. from GET /api/config/fee-types) */
  feeColumns?: string[];
  className?: string;
};

const productTypeLabel: Record<string, string> = {
  package: 'Package',
  hotel: 'Hotel',
  ticket: 'Ticket',
  car: 'Car',
};

function formatMoney(n: number): string {
  return `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export default function PriceTable({ rows, feeColumns, className = '' }: Props) {
  const fromRows = rows.length > 0
    ? Array.from(new Set(rows.flatMap((r) => r.fee_breakdown.map((f) => f.name))))
    : [];
  const columns = feeColumns && feeColumns.length > 0 ? feeColumns : fromRows;
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-gray-100 text-left text-sm font-medium text-gray-700">
            <th className="px-4 py-3 border-b border-gray-200">Product type</th>
            <th className="px-4 py-3 border-b border-gray-200">Name</th>
            <th className="px-4 py-3 border-b border-gray-200">Base price</th>
            {columns.map((c) => (
              <th key={c} className="px-4 py-3 border-b border-gray-200">{c}</th>
            ))}
            <th className="px-4 py-3 border-b border-gray-200 font-semibold">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-700">
                {productTypeLabel[row.product_type] ?? row.product_type}
              </td>
              <td className="px-4 py-3 font-medium text-gray-900">{row.name}</td>
              <td className="px-4 py-3 text-gray-700">{formatMoney(row.base_price)}</td>
              {columns.map((colName) => {
                const fee = row.fee_breakdown.find((f) => f.name === colName);
                return (
                  <td key={colName} className="px-4 py-3 text-gray-600">
                    {fee ? formatMoney(fee.amount) : '–'}
                  </td>
                );
              })}
              <td className="px-4 py-3 font-semibold text-gray-900">{formatMoney(row.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
