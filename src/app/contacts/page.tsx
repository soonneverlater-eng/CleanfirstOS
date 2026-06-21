import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { format } from 'date-fns'
import { Plus, Phone, Mail, Search, Users } from 'lucide-react'
import Badge from '@/components/Badge'

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: { type?: string; q?: string }
}) {
  const { type, q } = searchParams

  const contacts = await prisma.contact.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(q
        ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { jobs: true } },
      jobs: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { jobNumber: true, type: true, status: true },
      },
    },
  })

  const CONTACT_TYPE_STYLE: Record<string, string> = {
    lead: 'bg-yellow-100 text-yellow-700',
    customer: 'bg-green-100 text-green-700',
    insurer: 'bg-blue-100 text-blue-700',
    referral: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="p-8">
      <div className="page-header">
        <h1 className="page-title">Contacts</h1>
        <Link href="/contacts/new" className="btn-primary">
          <Plus className="w-4 h-4" /> Add Contact
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <form className="flex gap-3 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name, email, phone…"
              className="form-input pl-9"
            />
          </div>
          <select name="type" defaultValue={type ?? ''} className="form-select w-44">
            <option value="">All Types</option>
            <option value="lead">Leads</option>
            <option value="customer">Customers</option>
            <option value="insurer">Insurers</option>
            <option value="referral">Referral Sources</option>
          </select>
          <button type="submit" className="btn-secondary">Filter</button>
          {(q || type) && (
            <Link href="/contacts" className="text-sm text-slate-400 hover:text-slate-600">Clear</Link>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {['Name', 'Type', 'Contact Info', 'Source', 'Jobs', 'Last Job', 'Added'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {contacts.map(contact => (
              <tr key={contact.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-3.5">
                  <Link href={`/contacts/${contact.id}`} className="font-medium text-slate-900 hover:text-blue-600 transition-colors">
                    {contact.name}
                  </Link>
                  {contact.city && <div className="text-xs text-slate-400 mt-0.5">{contact.city}, {contact.province}</div>}
                </td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${CONTACT_TYPE_STYLE[contact.type] ?? 'bg-gray-100 text-gray-600'}`}>
                    {contact.type}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  {contact.phone && (
                    <div className="flex items-center gap-1.5 text-sm text-slate-700">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <a href={`tel:${contact.phone}`} className="hover:text-blue-600">{contact.phone}</a>
                    </div>
                  )}
                  {contact.email && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                      <Mail className="w-3 h-3" />
                      <a href={`mailto:${contact.email}`} className="hover:text-blue-600">{contact.email}</a>
                    </div>
                  )}
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-500 capitalize">{contact.source ?? '—'}</td>
                <td className="px-5 py-3.5 text-sm font-medium text-slate-700">{contact._count.jobs}</td>
                <td className="px-5 py-3.5">
                  {contact.jobs[0] ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge type={contact.jobs[0].type} />
                      <Badge status={contact.jobs[0].status} />
                    </div>
                  ) : <span className="text-slate-300">—</span>}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-400">
                  {format(new Date(contact.createdAt), 'MMM d, yyyy')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {contacts.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Users className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No contacts found</p>
          </div>
        )}
      </div>
    </div>
  )
}

