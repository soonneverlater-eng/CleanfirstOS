import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type StatCardProps = {
  label: string
  value: string | number
  icon: LucideIcon
  color: 'blue' | 'teal' | 'red' | 'green' | 'purple' | 'orange'
  href?: string
  sub?: string
}

const COLOR_MAP = {
  blue:   { icon: 'bg-blue-50 text-blue-600',   border: 'border-l-blue-500' },
  teal:   { icon: 'bg-teal-50 text-teal-600',   border: 'border-l-teal-500' },
  red:    { icon: 'bg-red-50 text-red-600',     border: 'border-l-red-500' },
  green:  { icon: 'bg-green-50 text-green-600', border: 'border-l-green-500' },
  purple: { icon: 'bg-purple-50 text-purple-600', border: 'border-l-purple-500' },
  orange: { icon: 'bg-orange-50 text-orange-600', border: 'border-l-orange-500' },
}

export default function StatCard({ label, value, icon: Icon, color, href, sub }: StatCardProps) {
  const { icon: iconClass, border } = COLOR_MAP[color]

  const content = (
    <div className={cn('card p-5 border-l-4', border, href && 'hover:shadow-md transition-shadow cursor-pointer')}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={cn('p-3 rounded-lg', iconClass)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )

  if (href) return <Link href={href}>{content}</Link>
  return content
}
