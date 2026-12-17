import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
}

export default function EmptyState({ icon: Icon, title, description }: Props) {
  return (
    <div className="bg-white rounded-2xl card-shadow p-12 flex flex-col items-center gap-2 text-center">
      <span className="w-14 h-14 rounded-full bg-blue-50 flex-center">
        <Icon size={22} className="text-brand-primary" />
      </span>
      <p className="text-sm font-medium text-text-primary">{title}</p>
      <p className="text-body-small text-text-secondary max-w-md">{description}</p>
    </div>
  );
}