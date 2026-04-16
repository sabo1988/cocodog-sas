import { cn, statusColor } from "../../lib/utils";

const variantColors: Record<string, string> = {
  green: "bg-green-100 text-green-800",
  red: "bg-red-100 text-red-800",
  yellow: "bg-yellow-100 text-yellow-800",
  blue: "bg-blue-100 text-blue-800",
  gray: "bg-gray-100 text-gray-800",
  orange: "bg-orange-100 text-orange-800",
};

interface BadgeProps {
  status?: string;
  variant?: string;
  className?: string;
  children?: React.ReactNode;
}

export function Badge({ status, variant, className, children }: BadgeProps) {
  const colorClass = variant
    ? variantColors[variant] ?? "bg-gray-100 text-gray-800"
    : statusColor(status ?? "");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        colorClass,
        className
      )}
    >
      {children ?? (status ? status.replace(/_/g, " ") : "")}
    </span>
  );
}
