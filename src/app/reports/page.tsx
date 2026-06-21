import { prisma } from '@/lib/prisma'
import { startOfMonth, subMonths, format } from 'date-fns'
import { formatCurrency } from '@/lib/utils'
import { BarChart3, TrendingUp, CheckCircle, Clock } from 'lucide-react'
import Badge from '@/components/Badge'

export default async function ReportsPage() {
  const now = new Date()
  const monthStart = startOfMonth(now)
  const lastMonthStart = startOfMonth(subMonths(now, 1))
  const lastMonthEnd = monthStart

  const [
    completedMTD,
    completedLastMonth,
    revenueMTD,
    revenueLastMonth,
    jobsByType,
    jobsByStatus,
    topContacts,
    avgJobValues,
  ] = await Promise.all([
    prisma.job.count({ where: { status: 'complete', endDate: { gte: monthStart } } }),
    prisma.job.count({ where: { status: 'complete', endDate: { gte: lastMonthStart, lt: lastMonthEnd } } }),
    prisma.job.aggregate({ where: { status: 'complete', endDate: { gte: monthStart } }, _sum: { actualCost: true } }),
    prisma.job.aggregate({ where: { status: 'complete', endDate: { gte: lastMonthStart, lt: lastMonthEnd } }, _sum: { actualCost: true } }),
    prisma.job.groupBy({ by: ['type'], _count: true, orderBy: { _count: { type: 'desc' } } }),
    prisma.job.groupBy({ by: ['status'], _count: true }),
    prisma.contact.findMany({
      where: { type: 'customer' },
      include: { _count: { select: { jobs: true } } },
      orderBy: { jobs: { _count: 'desc' } },
      take: 5,
    }),
    prisma.job.groupBy({ by: ['type'], _avg: { estimatedCost: true } }),
  ])

  const totalActive = await prisma.job.count({ where: { status: { notIn: ['complete', 'cancelled'] } } })

  return (
    <div className="p-8">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="text-sm text-slate-500 mt-0.5">{format(now, 'MMMM yyyy')}</p>
        </div>
      </div>

      {/* MTD vs Last Month */}
      <div className="grid grid-cols-4 gap-5 mb-7">
        <div className="card p-5 border-l-4 border-l-green-500">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">Revenue MTD</p>
              <p className="text-2xl font-bold text-slate-900">{formatCurrency(revenueMTD._sum.actualCost ?? 0)}</p>
              <p className="text-xs text-slate-400 mt-1">vs {formatCurrency(revenueLastMonth._sum.actualCost ?? 0)} last month</p>
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
        </div>

        <div className="card p-5 border-l-4 border-l-blue-500">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">Completed MTD</p>
              <p className="text-2xl font-bold text-slate-900">{completedMTD}</p>
              <p className="text-xs text-slate-400 mt-1">vs {completedLastMonth} last month</p>
            </div>
            <CheckCircle className="w-5 h-5 text-blue-500" />
          </div>
        </div>

        <div className="card p-5 border-l-4 border-l-orange-500">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">Active Jobs</p>
              <p className="text-2xl font-bold text-slate-900">{totalActive}</p>
              <p className="text-xs text-slate-400 mt-1">in progress</p>
            </div>
            <Clock className="w-5 h-5 text-orange-500" />
          </div>
        </div>

        <div className="card p-5 border-l-4 border-l-purple-500">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">Total Jobs</p>
              <p className="text-2xl font-bold text-slate-900">
                {jobsByStatus.reduce((s, g) => s + g._count, 0)}
              </p>
              <p className="text-xs text-slate-400 mt-1">all time</p>
            </div>
            <BarChart3 className="w-5 h-5 text-purple-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Jobs by Type */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Jobs by Type</h2>
          <div className="space-y-3">
            {jobsByType.map(g => {
              const total = jobsByType.reduce((s, x) => s + x._count, 0)
              const pct = total > 0 ? Math.round((g._count / total) * 100) : 0
              return (
                <div key={g.type}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Badge type={g.type} />
                    </div>
                    <span className="text-sm font-medium text-slate-700">{g._count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full">
                    <div className="h-1.5 bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Jobs by Status */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Jobs by Status</h2>
          <div className="space-y-3">
            {jobsByStatus.map(g => (
              <div key={g.status} className="flex items-center justify-between">
                <Badge status={g.status} />
                <span className="text-sm font-medium text-slate-700">{g._count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Top Customers</h2>
          <div className="space-y-3">
            {topContacts.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800 truncate">{c.name}</div>
                  <div className="text-xs text-slate-400">{c.city}</div>
                </div>
                <span className="text-sm font-bold text-slate-700">{c._count.jobs}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Avg Job Value by Type */}
        <div className="card p-5 col-span-3">
          <h2 className="font-semibold text-slate-900 mb-4">Average Estimated Value by Job Type</h2>
          <div className="grid grid-cols-6 gap-4">
            {avgJobValues.map(g => (
              <div key={g.type} className="text-center p-3 bg-slate-50 rounded-lg">
                <Badge type={g.type} />
                <p className="text-lg font-bold text-slate-900 mt-2">
                  {formatCurrency(g._avg.estimatedCost ?? 0)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
