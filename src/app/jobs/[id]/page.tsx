import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ChevronLeft, MapPin, User, Calendar, DollarSign, Shield } from 'lucide-react'
import Badge from '@/components/Badge'
import { updateJobStatus, addActivity } from '@/lib/actions'
import { formatCurrency } from '@/lib/utils'

const STATUSES = ['new', 'dispatched', 'assessment', 'mitigation', 'monitoring', 'restoration', 'complete', 'cancelled']

const ACTIVITY_ICON: Record<string, string> = {
  call: '📞', email: '✉️', note: '📝', visit: '🏠', status_change: '🔄', estimate: '💰',
}

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const job = await prisma.job.findUnique({
    where: { id: params.id },
    include: {
      contact: true,
      insuranceClaim: true,
      activities: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!job) notFound()

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link href="/jobs" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Jobs
        </Link>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="page-title font-mono">{job.jobNumber}</h1>
          <Badge type={job.type} />
          <Badge status={job.status} />
          {job.priority !== 'normal' && <Badge priority={job.priority} />}
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Created {format(new Date(job.createdAt), 'MMMM d, yyyy')}
          {job.startDate && ` · Started ${format(new Date(job.startDate), 'MMM d')}`}
          {job.endDate && ` · Completed ${format(new Date(job.endDate), 'MMM d')}`}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="col-span-1 space-y-5">
          {/* Job Info */}
          <div className="card p-5 space-y-4">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm font-medium text-slate-800">{job.serviceAddress}</div>
                {job.serviceCity && <div className="text-xs text-slate-500">{job.serviceCity}</div>}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <Link href={`/contacts/${job.contact.id}`} className="text-sm text-blue-600 hover:underline">
                {job.contact.name}
              </Link>
            </div>

            {job.contact.phone && (
              <div className="text-sm text-slate-500 pl-6">
                <a href={`tel:${job.contact.phone}`} className="hover:text-blue-600">{job.contact.phone}</a>
              </div>
            )}

            {job.assignedTo && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="text-sm text-slate-700">{job.assignedTo}</span>
              </div>
            )}
          </div>

          {/* Costs */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-700">Costs</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Estimated</span>
                <span className="font-medium text-slate-800">{formatCurrency(job.estimatedCost)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Actual</span>
                <span className="font-medium text-slate-800">{formatCurrency(job.actualCost)}</span>
              </div>
              {job.insuranceClaim?.coverageAmount && (
                <div className="flex justify-between text-sm border-t border-slate-100 pt-2">
                  <span className="text-slate-500">Coverage</span>
                  <span className="font-medium text-green-700">{formatCurrency(job.insuranceClaim.coverageAmount)}</span>
                </div>
              )}
              {job.insuranceClaim?.deductible && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Deductible</span>
                  <span className="font-medium text-slate-800">{formatCurrency(job.insuranceClaim.deductible)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Update Status */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Update Status</h3>
            <form action={updateJobStatus} className="space-y-3">
              <input type="hidden" name="jobId" value={job.id} />
              <select name="status" defaultValue={job.status} className="form-select">
                {STATUSES.map(s => (
                  <option key={s} value={s} className="capitalize">
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-primary w-full justify-center">Update</button>
            </form>
          </div>

          {/* Insurance */}
          {job.insuranceClaim && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4 text-blue-500" />
                <h3 className="text-sm font-semibold text-slate-700">Insurance Claim</h3>
                <Badge status={job.insuranceClaim.status} />
              </div>
              <div className="space-y-2 text-sm">
                {job.insuranceClaim.insuranceCompany && (
                  <div>
                    <span className="text-slate-500">Company: </span>
                    <span className="text-slate-800">{job.insuranceClaim.insuranceCompany}</span>
                  </div>
                )}
                {job.insuranceClaim.claimNumber && (
                  <div>
                    <span className="text-slate-500">Claim #: </span>
                    <span className="font-mono text-slate-800">{job.insuranceClaim.claimNumber}</span>
                  </div>
                )}
                {job.insuranceClaim.policyNumber && (
                  <div>
                    <span className="text-slate-500">Policy #: </span>
                    <span className="font-mono text-slate-800">{job.insuranceClaim.policyNumber}</span>
                  </div>
                )}
                {job.insuranceClaim.adjusterName && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-500">Adjuster: </span>
                    <span className="text-slate-800">{job.insuranceClaim.adjusterName}</span>
                  </div>
                )}
                {job.insuranceClaim.adjusterPhone && (
                  <div>
                    <a href={`tel:${job.insuranceClaim.adjusterPhone}`} className="text-blue-600 hover:underline">
                      {job.insuranceClaim.adjusterPhone}
                    </a>
                  </div>
                )}
                {job.insuranceClaim.adjusterEmail && (
                  <div>
                    <a href={`mailto:${job.insuranceClaim.adjusterEmail}`} className="text-blue-600 hover:underline text-xs">
                      {job.insuranceClaim.adjusterEmail}
                    </a>
                  </div>
                )}
                {job.insuranceClaim.notes && (
                  <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
                    {job.insuranceClaim.notes}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Description + Activity */}
        <div className="col-span-2 space-y-5">
          {/* Description */}
          {job.description && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Description / Scope</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>
            </div>
          )}

          {/* Activity Timeline */}
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Activity Timeline</h3>
            </div>

            {/* Add note */}
            <form action={addActivity} className="p-5 border-b border-slate-100 flex gap-3">
              <input type="hidden" name="jobId" value={job.id} />
              <input type="hidden" name="contactId" value={job.contactId} />
              <select name="type" className="form-select w-32 flex-shrink-0">
                <option value="note">Note</option>
                <option value="call">Call</option>
                <option value="email">Email</option>
                <option value="visit">Visit</option>
                <option value="estimate">Estimate</option>
              </select>
              <input name="description" required placeholder="Log an update…" className="form-input flex-1" />
              <button type="submit" className="btn-primary flex-shrink-0">Log</button>
            </form>

            {/* Activity list */}
            <div className="divide-y divide-slate-50">
              {job.activities.map(act => (
                <div key={act.id} className="px-5 py-4 flex gap-3">
                  <span className="text-base flex-shrink-0 mt-0.5">{ACTIVITY_ICON[act.type] ?? '•'}</span>
                  <div>
                    <p className="text-sm text-slate-700">{act.description}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {format(new Date(act.createdAt), 'MMMM d, yyyy · h:mm a')}
                    </p>
                  </div>
                </div>
              ))}
              {job.activities.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-sm">No activity yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
