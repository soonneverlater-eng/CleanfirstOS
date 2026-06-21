import { cn } from '@/lib/utils'

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-slate-100 text-slate-700',
  dispatched: 'bg-blue-100 text-blue-700',
  assessment: 'bg-yellow-100 text-yellow-800',
  mitigation: 'bg-orange-100 text-orange-700',
  monitoring: 'bg-purple-100 text-purple-700',
  restoration: 'bg-teal-100 text-teal-700',
  complete: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
  // insurance
  pending: 'bg-yellow-100 text-yellow-700',
  filed: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  denied: 'bg-red-100 text-red-600',
  settled: 'bg-teal-100 text-teal-700',
}

const TYPE_STYLES: Record<string, string> = {
  water: 'bg-blue-50 text-blue-600 border border-blue-200',
  fire: 'bg-orange-50 text-orange-600 border border-orange-200',
  mold: 'bg-green-50 text-green-600 border border-green-200',
  biohazard: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  storm: 'bg-purple-50 text-purple-600 border border-purple-200',
  cleaning: 'bg-teal-50 text-teal-600 border border-teal-200',
}

const TYPE_LABELS: Record<string, string> = {
  water: 'Water',
  fire: 'Fire & Smoke',
  mold: 'Mold',
  biohazard: 'Biohazard',
  storm: 'Storm',
  cleaning: 'Cleaning',
}

const PRIORITY_STYLES: Record<string, string> = {
  emergency: 'bg-red-600 text-white',
  high: 'bg-orange-100 text-orange-700',
  normal: 'bg-slate-100 text-slate-600',
  low: 'bg-gray-50 text-gray-500',
}

type BadgeProps = {
  status?: string
  type?: string
  priority?: string
  className?: string
}

export default function Badge({ status, type, priority, className }: BadgeProps) {
  const base = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize'

  if (status !== undefined) {
    return (
      <span className={cn(base, STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-700', className)}>
        {status}
      </span>
    )
  }
  if (type !== undefined) {
    return (
      <span className={cn(base, TYPE_STYLES[type] ?? 'bg-gray-100 text-gray-700', className)}>
        {TYPE_LABELS[type] ?? type}
      </span>
    )
  }
  if (priority !== undefined) {
    return (
      <span className={cn(base, PRIORITY_STYLES[priority] ?? 'bg-gray-100 text-gray-700', className)}>
        {priority}
      </span>
    )
  }
  return null
}
