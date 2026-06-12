import type { RecordStatus } from '@/types';
import { STATUS_LABELS } from '@/types';
import { cn } from '@/lib/utils';
import { Clock, FileCheck2, CheckCircle2 } from 'lucide-react';

interface StatusBadgeProps {
  status: RecordStatus;
  size?: 'sm' | 'md';
  className?: string;
}

const statusConfig: Record<RecordStatus, { color: string; icon: typeof Clock }> = {
  pending: {
    color: 'bg-slate-100 text-slate-600 border-slate-200',
    icon: Clock,
  },
  submitted: {
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: FileCheck2,
  },
  reviewed: {
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
};

export default function StatusBadge({ status, size = 'md', className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border rounded-full font-medium',
        config.color,
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        className
      )}
    >
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      {STATUS_LABELS[status]}
    </span>
  );
}
