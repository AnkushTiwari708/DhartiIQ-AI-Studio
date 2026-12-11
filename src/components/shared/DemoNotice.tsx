import { Info } from 'lucide-react';

interface DemoNoticeProps {
  title: string;
  description: string;
  compact?: boolean;
}

export function DemoNotice({ title, description, compact = false }: DemoNoticeProps) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-[#D4E3D8] bg-[#F1F8F3] text-[#173A26] ${
        compact ? 'px-3.5 py-2.5' : 'px-4 py-3'
      }`}
    >
      <Info className="h-4 w-4 shrink-0 text-[#145335] mt-0.5" />
      <div className="text-xs leading-relaxed">
        <span className="font-semibold text-[#11422B]">{title}</span>
        <span className="mx-1.5 text-[#688072]" aria-hidden="true">
          ·
        </span>
        <span className="text-[#3A5445]">{description}</span>
      </div>
    </div>
  );
}
