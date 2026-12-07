import { AlertTriangle } from 'lucide-react';
import type { ProductOptionRecord } from '../../shared/types';

export function DisabledOptionNotice({
  selectedOption,
}: {
  selectedOption: ProductOptionRecord | undefined;
}) {
  if (!selectedOption || selectedOption.enabled) return null;

  return (
    <div className="p-3.5 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-xs text-[#6E4409] flex items-start gap-2">
      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D98A1A]" aria-hidden="true" />
      <span>
        Your selected option ({selectedOption.label}) is currently paused by the studio. Your choice has been preserved—select an active option below to continue.
      </span>
    </div>
  );
}
