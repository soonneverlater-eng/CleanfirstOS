import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ChevronLeft, Phone, Mail, MapPin, Plus } from 'lucide-react'
import Badge from '@/components/Badge'
import { updateContact, addActivity } from '@/lib/actions'
import { formatCurrency } from '@/lib/utils'

const ACTIVITY_ICON: Record<string, string> = {
  call: '📞', email: '✉️', note: '📝', visit: '🏠', status_change: '🔄', estimate: '💰',
}

export default async function ContactDetailPage({ params }: { params: { id: string } }) {
  const contact = await prisma.contact.findUnique({
    where: { id: params.id },
    include: {
      jobs: {
        orderBy: { createdAt: 'desc' },
        include: { insuranceClaim: { select: { status: true } } },
      },
      activities: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!contact) notFound()

  const updateContactWithId = updateContact.bind(null, contact.id)

  const CONTACT_TYPE_STYLE: Record<string, string> = {
    lead: 'bg-yellow-100 text-yellow-700',
    customer: 'bg-green-100 text-green-700',
    insurer: 'bg-blue-100 text-blue-700',
    referral: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link href="/contacts" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Contacts
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="page-title">{contact.name}</h1>
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${CONTACT_TYPE_STYLE[contact.type] ?? 'bg-gray-100 text-gray-600'}`}>
            {contact.type}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Info + Edit */}
        <div className="col-span-1 space-y-5">
          {/* Quick Info */}
          <div className="card p-5 space-y-3">
            {contact.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-slate-400" />
                <a href={`tel:${contact.phone}`} className="text-slate-700 hover:text-blue-600">{contact.phone}</a>
              </div>
            )}
            {contact.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-slate-400" />
                <a href={`mailto:${contact.email}`} className="text-slate-700 hover:text-blue-600">{contact.email}</a>
              </div>
            )}
            {(contact.address || contact.city) && (
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                <span className="text-slate-700">
                  {contact.address && <>{contact.address}<br /></>}
                  {contact.city}, {contact.province} {contact.postalCode}
                </span>
              </div>
            )}
            {contact.source && (
              <div className="text-xs text-slate-400 pt-1 border-t border-slate-100">
                Source: <span className="capitalize">{contact.source}</span>
              </div>
            )}
            {contact.notes && (
              <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 leading-relaxed">
                {contact.notes}
              </div>
            )}
          </div>

          {/* Edit Form */}
          <details className="card">
            <summary className="p-4 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50 rounded-xl select-none">
              Edit Contact
            </summary>
            <form action={updateContactWithId} className="p-4 pt-0 space-y-3 border-t border-slate-100">
              <div>
                <label className="form-label">Name *</label>
                <input name="name" required defaultValue={contact.name} className="form-input" />
              </div>
              <div>
                <label className="form-label">Phone</label>
                <input name="phone" defaultValue={contact.phone ?? ''} className="form-input" />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input name="email" defaultValue={contact.email ?? ''} className="form-input" />
              </div>
              <div>
                <label className="form-label">Address</label>
                <input name="address" defaultValue={contact.address ?? ''} className="form-input" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="form-label">City</label>
                  <input name="city" defaultValue={contact.city ?? ''} className="form-input" />
                </div>
                <div>
                  <label className="form-label">Province</label>
                  <select name="province" defaultValue={contact.province ?? 'ON'} className="form-select">
                    {['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT'].map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Postal Code</label>
                <input name="postalCode" defaultValue={contact.postalCode ?? ''} className="form-input" />
              </div>
              <div>
                <label className="form-label">Type</label>
                <select name="type" defaultValue={contact.type} className="form-select">
                  <option value="lead">Lead</option>
                  <option value="customer">Customer</option>
                  <option value="insurer">Insurance Company</option>
                  <option value="referral">Referral Source</option>
                </select>
              </div>
              <div>
                <label className="form-label">Source</label>
                <select name="source" defaultValue={contact.source ?? ''} className="form-select">
                  <option value="">Unknown</option>
                  <option value="google">Google Search</option>
                  <option value="referral">Referral</option>
                  <option value="insurance">Insurance</option>
                  <option value="repeat">Repeat Customer</option>
                  <option value="walkin">Walk-in / Direct</option>
                  <option value="social">Social Media</option>
                </select>
              </div>
              <div>
                <label className="form-label">Notes</label>
                <textarea name="notes" rows={3} defaultValue={contact.notes ?? ''} className="form-textarea" />
              </div>
              <button type="submit" className="btn-primary w-full justify-center">Save Changes</button>
            </form>
          </details>
        </div>

        {/* Right: Jobs + Activity */}
        <div className="col-span-2 space-y-5">
          {/* Jobs */}
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Jobs ({contact.jobs.length})</h2>
              <Link href={`/jobs/new?contactId=${contact.id}`} className="btn-primary text-xs py-1.5 px-3">
                <Plus className="w-3.5 h-3.5" /> New Job
              </Link>
            </div>
            {contact.jobs.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">No jobs yet</div>
            ) : (
              <div className="divide-y divide-slate-50">
                {contact.jobs.map(job => (
                  <Link key={job.id} href={`/jobs/${job.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium text-sm text-slate-900">{job.jobNumber}</span>
                        <Badge type={job.type} />
                        {job.priority === 'emergency' && <Badge priority="emergency" />}
                      </div>
                      <div className="text-xs text-slate-500">{job.serviceCity ?? job.serviceAddress}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge status={job.status} />
                      {job.insuranceClaim && (
                        <span className="text-xs text-slate-400">Insurance</span>
                      )}
                    </div>
                    <div className="text-right text-xs text-slate-400">
                      <div>{formatCurrency(job.estimatedCost)}</div>
                      <div>{format(new Date(job.createdAt), 'MMM d, yyyy')}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Activity */}
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Activity</h2>
            </div>

            {/* Add note form */}
            <form action={addActivity} className="p-5 border-b border-slate-100 flex gap-3">
              <input type="hidden" name="contactId" value={contact.id} />
              <select name="type" className="form-select w-32 flex-shrink-0">
                <option value="note">Note</option>
                <option value="call">Call</option>
                <option value="email">Email</option>
                <option value="visit">Visit</option>
              </select>
              <input name="description" required placeholder="Add a note…" className="form-input flex-1" />
              <button type="submit" className="btn-primary flex-shrink-0">Log</button>
            </form>

            <div className="divide-y divide-slate-50">
              {contact.activities.map(act => (
                <div key={act.id} className="px-5 py-3.5 flex gap-3">
                  <span className="text-base flex-shrink-0 mt-0.5">{ACTIVITY_ICON[act.type] ?? '•'}</span>
                  <div>
                    <p className="text-sm text-slate-700">{act.description}</p>
                    <p className="text-xs text-slate-400 mt-1">{format(new Date(act.createdAt), 'MMM d, yyyy · h:mm a')}</p>
                  </div>
                </div>
              ))}
              {contact.activities.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm">No activity yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
