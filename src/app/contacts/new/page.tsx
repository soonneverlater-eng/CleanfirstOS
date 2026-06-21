import { createContact } from '@/lib/actions'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NewContactPage() {
  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link href="/contacts" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Contacts
        </Link>
        <h1 className="page-title">New Contact</h1>
      </div>

      <form action={createContact} className="card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="form-label">Full Name / Company *</label>
            <input name="name" required placeholder="e.g. Sarah Johnson" className="form-input" />
          </div>

          <div>
            <label className="form-label">Phone</label>
            <input name="phone" type="tel" placeholder="(416) 555-0100" className="form-input" />
          </div>

          <div>
            <label className="form-label">Email</label>
            <input name="email" type="email" placeholder="email@example.com" className="form-input" />
          </div>

          <div className="col-span-2">
            <label className="form-label">Street Address</label>
            <input name="address" placeholder="123 Main Street" className="form-input" />
          </div>

          <div>
            <label className="form-label">City</label>
            <input name="city" placeholder="Toronto" className="form-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Province</label>
              <select name="province" defaultValue="ON" className="form-select">
                {['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Postal Code</label>
              <input name="postalCode" placeholder="M5V 2T6" className="form-input" />
            </div>
          </div>

          <div>
            <label className="form-label">Contact Type</label>
            <select name="type" defaultValue="lead" className="form-select">
              <option value="lead">Lead</option>
              <option value="customer">Customer</option>
              <option value="insurer">Insurance Company</option>
              <option value="referral">Referral Source</option>
            </select>
          </div>

          <div>
            <label className="form-label">Lead Source</label>
            <select name="source" className="form-select">
              <option value="">Unknown</option>
              <option value="google">Google Search</option>
              <option value="referral">Referral</option>
              <option value="insurance">Insurance</option>
              <option value="repeat">Repeat Customer</option>
              <option value="walkin">Walk-in / Direct</option>
              <option value="social">Social Media</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="form-label">Notes</label>
            <textarea name="notes" rows={3} placeholder="Any relevant notes…" className="form-textarea" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">Save Contact</button>
          <Link href="/contacts" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
