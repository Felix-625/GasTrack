/**
 * W11 — Sales & Revenue Reports
 *
 * Backed by GET /api/reports/sales?from=&to=.
 * Owner-only analytics dashboard:
 * - Summary KPI cards (total revenue, swap sales, delivery orders).
 * - Date presets: Today, Last 7 Days, This Month, All Time, Custom range.
 * - Interactive Recharts visual breakdown.
 * - Daily and monthly tabular logs.
 * - CSV export & Print report.
 */

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownToLine,
  BarChart3,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileSpreadsheet,
  Package,
  Printer,
  RefreshCcw,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Skeleton,
} from '@/components/ui';
import reportApi from '@/api/reports';
import { formatDate, formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

export function ReportsPage() {
  const today = new Date().toISOString().split('T')[0];

  // Helper date preset strings
  const getDaysAgo = (days) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  const getFirstDayOfMonth = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  };

  // Preset options
  const [preset, setPreset] = useState('month'); // 'today' | '7days' | 'month' | 'all' | 'custom'
  const [fromDate, setFromDate] = useState(getFirstDayOfMonth());
  const [toDate, setToDate] = useState(today);

  const handlePresetChange = (selected) => {
    setPreset(selected);
    if (selected === 'today') {
      setFromDate(today);
      setToDate(today);
    } else if (selected === '7days') {
      setFromDate(getDaysAgo(7));
      setToDate(today);
    } else if (selected === 'month') {
      setFromDate(getFirstDayOfMonth());
      setToDate(today);
    } else if (selected === 'all') {
      setFromDate('');
      setToDate('');
    }
  };

  // Fetch sales report
  const {
    data: report,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['reports', 'sales', { fromDate, toDate }],
    queryFn: () =>
      reportApi.getSalesReport({
        from: fromDate || undefined,
        to: toDate || undefined,
      }),
  });

  const summary = report?.summary || {
    total_revenue: 0,
    total_swap_revenue: 0,
    total_orders_revenue: 0,
    total_transactions: 0,
  };

  const dailyTotals = report?.daily_totals || [];
  const monthlyTotals = report?.monthly_totals || [];

  // Prepare chart data (reverse daily totals so older dates are on left)
  const chartData = useMemo(() => {
    return [...dailyTotals].reverse().map((d) => ({
      date: d.date,
      displayDate: formatDate(d.date),
      Swaps: d.swap_sales_total,
      Deliveries: d.orders_total,
      Total: d.total_sales,
    }));
  }, [dailyTotals]);

  // CSV Export Handler
  const exportToCSV = () => {
    if (!dailyTotals.length) return;
    const headers = [
      'Date',
      'Swap Sales Revenue (PHP)',
      'Swap Sales Count',
      'Delivered Orders Revenue (PHP)',
      'Delivered Orders Count',
      'Total Daily Revenue (PHP)',
    ];

    const rows = dailyTotals.map((d) => [
      d.date,
      Number(d.swap_sales_total || 0).toFixed(2),
      d.swap_sales_count || 0,
      Number(d.orders_total || 0).toFixed(2),
      d.orders_count || 0,
      Number(d.total_sales || 0).toFixed(2),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `GasTrack_Sales_Report_${fromDate || 'start'}_to_${toDate || 'end'}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Controls */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between print:hidden">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Sales & Revenue Reports
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Audited financial breakdown across in-store cylinder swaps and delivered phone/online orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={exportToCSV}
            disabled={dailyTotals.length === 0}
            className="flex items-center gap-1.5"
            title="Download report as CSV spreadsheet"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-fern" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 bg-onyx text-bone hover:bg-onyx-800"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Report</span>
          </Button>
        </div>
      </div>

      {/* Date Filter Toolbar */}
      <Card className="p-3.5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'today', label: 'Today' },
              { id: '7days', label: 'Last 7 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'all', label: 'All Time' },
              { id: 'custom', label: 'Custom' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetChange(p.id)}
                className={`rounded-[4px] px-3 py-1 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
                  preset === p.id
                    ? 'bg-onyx text-bone'
                    : 'bg-bone-100 text-onyx-700 hover:bg-bone-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Date Pickers */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-onyx-600">From:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setPreset('custom');
                setFromDate(e.target.value);
              }}
              className="rounded-[4px] border border-onyx/20 bg-white px-2 py-1 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            />
            <span className="font-medium text-onyx-600">To:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setPreset('custom');
                setToDate(e.target.value);
              }}
              className="rounded-[4px] border border-onyx/20 bg-white px-2 py-1 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            />
          </div>
        </div>
      </Card>

      {/* Printable Header (Only shown during printing) */}
      <div className="hidden print:block border-b border-onyx pb-2 mb-4">
        <h1 className="text-2xl font-bold">GasTrack Store Revenue Report</h1>
        <p className="text-xs text-gray-600">
          Period: {fromDate ? formatDate(fromDate) : 'Inception'} to{' '}
          {toDate ? formatDate(toDate) : 'Present'}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Revenue */}
        <Card className="p-4 border-onyx/20">
          <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
            Total Gross Revenue
          </span>
          <div className="mt-2 font-heading text-2xl font-bold text-fern sm:text-3xl">
            {isLoading ? <Skeleton className="h-8 w-32" /> : formatMoney(summary.total_revenue)}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Combined cash and completed order sales
          </p>
        </Card>

        {/* Swap Sales Revenue */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Walk-in Swaps
            </span>
            <RefreshCcw className="h-4 w-4 text-fern" />
          </div>
          <div className="mt-2 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {isLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              formatMoney(summary.total_swap_revenue)
            )}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Over-the-counter cylinder exchanges
          </p>
        </Card>

        {/* Delivered Orders Revenue */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Delivery Orders
            </span>
            <Truck className="h-4 w-4 text-slate" />
          </div>
          <div className="mt-2 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {isLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              formatMoney(summary.total_orders_revenue)
            )}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Online & phone orders delivered
          </p>
        </Card>

        {/* Total Transactions */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Total Transactions
            </span>
            <CheckCircle2 className="h-4 w-4 text-honey-600" />
          </div>
          <div className="mt-2 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {isLoading ? <Skeleton className="h-8 w-16" /> : summary.total_transactions}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Fulfillments & completed tickets
          </p>
        </Card>
      </div>

      {/* Recharts Revenue Bar Chart */}
      <Card className="p-4 sm:p-5 print:hidden">
        <div className="flex items-center justify-between border-b border-onyx/10 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-onyx" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-onyx">
              Revenue Breakdown Trend
            </h2>
          </div>
          <span className="text-xs text-onyx-500">Daily Revenue (PHP)</span>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full rounded" />
        ) : chartData.length === 0 ? (
          <div className="py-16 text-center text-xs text-onyx-500">
            No sales transactions found for the chosen date range.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis
                  dataKey="displayDate"
                  tick={{ fontSize: 11, fill: '#6B7280' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E7EB' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#6B7280' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickFormatter={(val) => `₱${val}`}
                />
                <Tooltip
                  formatter={(value) => [formatMoney(value), '']}
                  labelStyle={{ fontWeight: 'bold', color: '#0D0D0D' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '6px',
                    borderColor: '#E5E7EB',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                />
                <Bar dataKey="Swaps" fill="#14532D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Deliveries" fill="#1E3A5F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Daily Breakdown Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-onyx/10 p-3.5 bg-white flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-onyx">
            Daily Sales Breakdown ({dailyTotals.length} days)
          </h3>
          <span className="text-xs text-onyx-500">
            Total: {formatMoney(summary.total_revenue)}
          </span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : dailyTotals.length === 0 ? (
          <div className="py-12 text-center text-xs text-onyx-500">
            No daily sales recorded for this date period.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-onyx/10 bg-bone-100/60 uppercase tracking-wider text-[11px] font-bold text-onyx-600">
                <tr>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5 text-right">Swap Sales</th>
                  <th className="px-4 py-2.5 text-center">Swaps Qty</th>
                  <th className="px-4 py-2.5 text-right">Delivery Orders</th>
                  <th className="px-4 py-2.5 text-center">Orders Qty</th>
                  <th className="px-4 py-2.5 text-right font-bold text-onyx">
                    Daily Gross (PHP)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-onyx/5">
                {dailyTotals.map((d) => (
                  <tr key={d.date} className="hover:bg-bone-100/30 transition-colors">
                    <td className="px-4 py-2.5 font-semibold text-onyx">
                      {formatDate(d.date)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-fern font-medium">
                      {formatMoney(d.swap_sales_total)}
                    </td>
                    <td className="px-4 py-2.5 text-center text-onyx-600">
                      {d.swap_sales_count}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate font-medium">
                      {formatMoney(d.orders_total)}
                    </td>
                    <td className="px-4 py-2.5 text-center text-onyx-600">
                      {d.orders_count}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-onyx">
                      {formatMoney(d.total_sales)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default ReportsPage;
