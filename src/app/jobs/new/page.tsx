import { prisma } from '@/lib/prisma'
import { createJob } from '@/lib/actions'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function NewJobPage({
  searchParams,
}: {
  searchParams: { contactId?: string }
}) {
  const contacts = await prisma.contact.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, city: true, type: true },
  })

  const preselected = searchParams.contactId

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <Link href="/jobs" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Jobs
        </Link>
        <h1 className="page-title">New Job</h1>
      </div>

      <form action={createJob} className="space-y-5">
        {/* Client */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Client</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="form-label">Select Contact *</label>
              <select name="contactId" required defaultValue={preselected ?? ''} className="form-select">
                <option value="">— Select a contact —</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.city ? ` (${c.city})` : ''} — {c.type}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-400 mt-1">
                Don&apos;t see them? <Link href="/contacts/new" className="text-blue-600 hover:underline">Add a new contact first</Link>
              </p>
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Job Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Job Type *</label>
              <select name="type" required className="form-select">
                <option value="water">Water Damage</option>
                <option value="fire">Fire &amp; Smoke</option>
                <option value="mold">Mold Remediation</option>
                <option value="biohazard">Biohazard / Trauma</option>
                <option value="storm">Storm Damage</option>
                <option value="cleaning">General Cleaning</option>
              </select>
            </div>

            <div>
              <label className="form-label">Priority</label>
              <select name="priority" defaultValue="normal" className="form-select">
                <option value="emergency">🔴 Emergency</option>
                <option value="high">🟠 High</option>
                <option value="normal">🟡 Normal</option>
                <option value="low">⚪ Low</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="form-label">Service Address *</label>
              <input name="serviceAddress" required placeholder="123 Main Street" className="form-input" />
            </div>

            <div>
              <label className="form-label">City</label>
              <input name="serviceCity" placeholder="Toronto" className="form-input" />
            </div>

            <div>
              <label className="form-label">Estimated Cost (CAD)</label>
              <input name="estimatedCost" type="number" step="0.01" placeholder="0.00" className="form-input" />
            </div>

            <div>
              <label className="form-label">Assigned To</label>
              <select name="assignedTo" className="form-select">
                <option value="">Unassigned</option>
                <option value="Jake Morrison">Jake Morrison</option>
                <option value="Maria Santos">Maria Santos</option>
                <option value="Tyler Brown">Tyler Brown</option>
                <option value="Priya Sharma">Priya Sharma</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="form-label">Description / Scope</label>
              <textarea name="description" rows={4} placeholder="Describe the damage, scope of work, initial findings…" className="form-textarea" />
            </div>
          </div>
        </div>

        {/* Insurance */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Insurance Claim</h2>
          <label className="flex items-center gap-2 text-sm text-slate-700 mb-4 cursor-pointer">
            <input type="checkbox" name="hasInsurance" className="rounded border-slate-300 text-blue-600" />
            This job has an active insurance claim
          </label>
          <div className="grid grid-cols-2 gap-4 pl-6">
            <div>
              <label className="form-label">Insurance Company</label>
              <input name="insuranceCompany" placeholder="e.g. Intact Insurance" className="form-input" />
            </div>
            <div>
              <label className="form-label">Claim Number</label>
              <input name="claimNumber" placeholder="e.g. INT-2024-12345" className="form-input" />
            </div>
            <div>
              <label className="form-label">Policy Number</label>
              <input name="policyNumber" className="form-input" />
            </div>
            <div>
              <label className="form-label">Deductible (CAD)</label>
              <input name="deductible" type="number" step="0.01" placeholder="0.00" className="form-input" />
            </div>
            <div>
              <label className="form-label">Adjuster Name</label>
              <input name="adjusterName" className="form-input" />
            </div>
            <div>
              <label className="form-label">Adjuster Phone</label>
              <input name="adjusterPhone" type="tel" className="form-input" />
            </div>
            <div className="col-span-2">
              <label className="form-label">Adjuster Email</label>
              <input name="adjusterEmail" type="email" className="form-input" />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn-primary">Create Job</button>
          <Link href="/jobs" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
