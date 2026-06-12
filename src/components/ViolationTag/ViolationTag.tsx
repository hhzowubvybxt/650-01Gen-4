import type { ViolationType, Severity } from '@/types';
import { VIOLATION_TYPE_LABELS, SEVERITY_LABELS } from '@/types';
import { cn } from '@/lib/utils';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface ViolationTagProps {
  type: ViolationType;
  severity?: Severity;
  showIcon?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

const typeColors: Record<ViolationType, string> = {
  exaggeration: 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200',
  omission: 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200',
  waiting_period_error: 'bg-sky-100 text-sky-700 border-sky-200 hover:bg-sky-200',
};

const severityIcons = {
  high: AlertTriangle,
  medium: AlertCircle,
  low: Info,
};

export default function ViolationTag({
  type,
  severity,
  showIcon = true,
  size = 'md',
  className,
}: ViolationTagProps) {
  const Icon = severity ? severityIcons[severity] : AlertCircle;
  
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border rounded-full font-medium transition-colors',
        typeColors[type],
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        className
      )}
    >
      {showIcon && <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />}
      {VIOLATION_TYPE_LABELS[type]}
      {severity && (
        <span className="opacity-75">· {SEVERITY_LABELS[severity]}</span>
      )}
    </span>
  );
}
