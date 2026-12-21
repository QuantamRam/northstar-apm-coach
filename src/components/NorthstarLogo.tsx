import Link from "next/link";
import { cn } from "@/lib/utils";

export function NorthstarLogo({
  href = "/",
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-[0_6px_16px_rgba(139,92,246,0.32)]"
        style={{
          background:
            "linear-gradient(135deg, #f43f5e 0%, #c026d3 42%, #6366f1 78%, #0ea5e9 100%)",
        }}
        aria-hidden="true"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2.5L14.3 9.7L21.5 12L14.3 14.3L12 21.5L9.7 14.3L2.5 12L9.7 9.7L12 2.5Z"
            fill="white"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-[17px] font-bold tracking-[-0.025em] text-slate-900">
          Northstar
        </span>
      )}
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-full">
      {inner}
    </Link>
  );
}
