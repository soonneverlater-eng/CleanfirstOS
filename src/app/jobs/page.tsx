import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { format } from 'date-fns'
import { Plus, Search, Briefcase } from 'lucide-react'
import Badge from '@/components/Badge'
import { formatCurrency } from '@/lib/utils'

const STATUSES = ['new', 'dispatched', 'assessment', 'mitigation', 'monitoring', 'restoration', 'complete', 'cancelled']
const TYPES = ['water', 'fire', 'mold', 'biohazard', 'storm', 'cleaning']

export default async function JobsPage({
  searchParams,
}: {
  searchParams: { status?: string; type?: string; priority?: string; q?: string }
}) {
  const { status, type, priority, q } = searchParams

  const jobs = await prisma.job.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(type ? { type } : {}),
      ...(priority ? { priority } : {}),
      ...(q ? { OR: [
        { jobNumber: { contains: q } },
        { serviceAddress: { contains: q } },
        { serviceCity: { contains: q } },
        { contact: { name: { contains: q } } },
      ] } : {}),
    },
    orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }],
    include: {
      contact: { select: { id: true, name: true } },
      insuranceClaim: { select: { status: true, insuranceCompany: true } },
    },
  })

  const activeCount = await prisma.job.count({ where: { status: { notIn: ['complete', 'cancelled'] } } })

  return (
    <div className="p-8">
      <div className="page-header">
        <div>
          <h1 className="page-title">Jobs</h1>
          <p className="text-sm text-slate-500 mt-0.5">{activeCount} active</p>
        </div>
        <Link href="/jobs/new" className="btn-primary">
          <Plus className="w-4 h-4" /> New Job
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <form className="flex flex-wrap gap-3 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Job #, client, address…" className="form-input pl-9 w-56" />
          </div>

          <select name="status" defaultValue={status ?? ''} className="form-select w-36">
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>

          <select name="type" defaultValue={type ?? ''} className="form-select w-36">
            <option value="">All Types</option>
            {TYPES.map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>

          <select name="priority" defaultValue={priority ?? ''} className="form-select w-36">
            <option value="">All Priorities</option>
            <option value="emergency">Emergency</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <button type="submit" className="btn-secondary">Filter</button>
          {(status || type || priority || q) && (
            <Link href="/jobs" className="text-sm text-slate-400 hover:text-slate-600">Clear</Link>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {['Job #', 'Client', 'Type', 'Status', 'Priority', 'Location', 'Assigned', 'Est. Value', 'Date'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {jobs.map(job => (
              <tr
                key={job.id}
                className={`hover:bg-slate-50/70 transition-colors ${job.priority === 'emergency' ? 'bg-red-50/30' : ''}`}
              >
                <td className="px-4 py-3.5">
                  <Link href={`/jobs/${job.id}`} className="font-mono font-medium text-sm text-blue-600 hover:text-blue-800">
                    {job.jobNumber}
                  </Link>
                </td>
                <td className="px-4 py-3.5">
                  <Link href={`/contacts/${job.contact.id}`} className="text-sm text-slate-700 hover:text-blue-600">
                    {job.contact.name}
                  </Link>
                </td>
                <td className="px-4 py-3.5"><Badge type={job.type} /></td>
                <td className="px-4 py-3.5"><Badge status={job.status} /></td>
                <td className="px-4 py-3.5"><Badge priority={job.priority} /></td>
                <td className="px-4 py-3.5 text-sm text-slate-600 max-w-[160px] truncate">
                  {job.serviceCity ?? job.serviceAddress}
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-500">{job.assignedTo ?? '—'}</td>
                <td className="px-4 py-3.5 text-sm text-slate-700 font-medium">
                  {formatCurrency(job.estimatedCost)}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                  {format(new Date(job.createdAt), 'MMM d, yyyy')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Briefcase className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No jobs found</p>
          </div>
        )}
      </div>
    </div>
  )
}
