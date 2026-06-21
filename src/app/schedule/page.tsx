import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import Badge from '@/components/Badge'
import { Calendar } from 'lucide-react'
import Link from 'next/link'

export default async function SchedulePage() {
  const activeJobs = await prisma.job.findMany({
    where: { status: { notIn: ['complete', 'cancelled'] } },
    orderBy: [{ priority: 'asc' }, { startDate: 'asc' }],
    include: { contact: { select: { name: true, phone: true } } },
  })

  const byTech = activeJobs.reduce<Record<string, typeof activeJobs>>((acc, job) => {
    const tech = job.assignedTo ?? 'Unassigned'
    if (!acc[tech]) acc[tech] = []
    acc[tech].push(job)
    return acc
  }, {})

  return (
    <div className="p-8">
      <div className="page-header">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="text-sm text-slate-500 mt-0.5">Active jobs by technician</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {Object.entries(byTech).map(([tech, jobs]) => (
          <div key={tech} className="card overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              <h2 className="font-semibold text-slate-800">{tech}</h2>
              <span className="ml-auto text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                {jobs.length} job{jobs.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y divide-slate-50">
              {jobs.map(job => (
                <Link key={job.id} href={`/jobs/${job.id}`} className="block p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-medium text-blue-600">{job.jobNumber}</span>
                    <Badge type={job.type} />
                    <Badge status={job.status} />
                    {job.priority === 'emergency' && <Badge priority="emergency" />}
                  </div>
                  <div className="text-sm text-slate-700">{job.contact.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {job.serviceCity ?? job.serviceAddress}
                    {job.startDate && ` · Started ${format(new Date(job.startDate), 'MMM d')}`}
                  </div>
                  {job.contact.phone && (
                    <a
                      href={`tel:${job.contact.phone}`}
                      onClick={e => e.stopPropagation()}
                      className="text-xs text-blue-500 hover:underline mt-1 block"
                    >
                      {job.contact.phone}
                    </a>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {Object.keys(byTech).length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No active jobs scheduled</p>
        </div>
      )}
    </div>
  )
}
