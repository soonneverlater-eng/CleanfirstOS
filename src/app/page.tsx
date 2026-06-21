import { prisma } from '@/lib/prisma'
import { format, startOfMonth, subDays } from 'date-fns'
import Link from 'next/link'
import StatCard from '@/components/StatCard'
import Badge from '@/components/Badge'
import { Briefcase, Users, AlertTriangle, DollarSign, Plus, Clock } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const PIPELINE = [
  { key: 'new',         label: 'New',         cls: 'bg-slate-100 text-slate-700' },
  { key: 'dispatched',  label: 'Dispatched',   cls: 'bg-blue-100 text-blue-700' },
  { key: 'assessment',  label: 'Assessment',   cls: 'bg-yellow-100 text-yellow-800' },
  { key: 'mitigation',  label: 'Mitigation',   cls: 'bg-orange-100 text-orange-700' },
  { key: 'monitoring',  label: 'Monitoring',   cls: 'bg-purple-100 text-purple-700' },
  { key: 'restoration', label: 'Restoration',  cls: 'bg-teal-100 text-teal-700' },
  { key: 'complete',    label: 'Complete',     cls: 'bg-green-100 text-green-700' },
]

const ACTIVITY_ICON: Record<string, string> = {
  call: '📞',
  email: '✉️',
  note: '📝',
  visit: '🏠',
  status_change: '🔄',
  estimate: '💰',
}

export default async function Dashboard() {
  const now = new Date()
  const monthStart = startOfMonth(now)
  const weekAgo = subDays(now, 7)

  const [
    activeJobs,
    newLeads,
    emergencyJobs,
    recentJobs,
    recentActivities,
    jobsByStatus,
    revenueResult,
  ] = await Promise.all([
    prisma.job.count({ where: { status: { notIn: ['complete', 'cancelled'] } } }),
    prisma.contact.count({ where: { type: 'lead', createdAt: { gte: weekAgo } } }),
    prisma.job.count({ where: { priority: 'emergency', status: { notIn: ['complete', 'cancelled'] } } }),
    prisma.job.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { contact: { select: { name: true } } },
    }),
    prisma.activity.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        contact: { select: { name: true } },
        job: { select: { jobNumber: true } },
      },
    }),
    prisma.job.groupBy({ by: ['status'], _count: true }),
    prisma.job.aggregate({
      where: { status: 'complete', endDate: { gte: monthStart } },
      _sum: { actualCost: true },
    }),
  ])

  const revenue = revenueResult._sum.actualCost ?? 0
  const statusCounts = Object.fromEntries(jobsByStatus.map(g => [g.status, g._count]))

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">{format(now, 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/contacts/new" className="btn-secondary">
            <Plus className="w-4 h-4" /> New Lead
          </Link>
          <Link href="/jobs/new" className="btn-primary">
            <Plus className="w-4 h-4" /> New Job
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-5 mb-7">
        <StatCard label="Active Jobs" value={activeJobs} icon={Briefcase} color="blue" href="/jobs" />
        <StatCard label="New Leads (7d)" value={newLeads} icon={Users} color="teal" href="/contacts?type=lead" />
        <StatCard label="Emergency Active" value={emergencyJobs} icon={AlertTriangle} color="red" href="/jobs?priority=emergency" />
        <StatCard label="Revenue MTD" value={formatCurrency(revenue)} icon={DollarSign} color="green" sub="completed jobs" />
      </div>

      {/* Pipeline */}
      <div className="card p-5 mb-6">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">Job Pipeline</h2>
        <div className="grid grid-cols-7 gap-3">
          {PIPELINE.map(({ key, label, cls }) => (
            <Link
              key={key}
              href={`/jobs?status=${key}`}
              className="text-center p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all"
            >
              <div className="text-2xl font-bold text-slate-800 mb-1.5">{statusCounts[key] ?? 0}</div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Two-column lower section */}
      <div className="grid grid-cols-5 gap-6">
        {/* Recent Jobs */}
        <div className="col-span-3 card overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Jobs</h2>
            <Link href="/jobs" className="text-sm text-blue-600 hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentJobs.map(job => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-medium text-sm text-slate-900">{job.jobNumber}</span>
                    <Badge type={job.type} />
                    {job.priority === 'emergency' && <Badge priority="emergency" />}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {job.contact.name} · {job.serviceCity ?? job.serviceAddress}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={job.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="col-span-2 card overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Recent Activity</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentActivities.map(act => (
              <div key={act.id} className="px-5 py-3 flex gap-3">
                <span className="text-base mt-0.5 flex-shrink-0">
                  {ACTIVITY_ICON[act.type] ?? '•'}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-700 leading-relaxed">{act.description}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Clock className="w-3 h-3 text-slate-300" />
                    <p className="text-xs text-slate-400">
                      {act.contact?.name ?? act.job?.jobNumber} · {format(new Date(act.createdAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
