import { cn } from "@/lib/cn";

type LogoProps = {
  className?: string;
  markClassName?: string;
  wordmark?: boolean;
  inverted?: boolean;
};

export function Logo({
  className,
  markClassName,
  wordmark = true,
  inverted = false,
}: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-xl",
          inverted ? "bg-white/15 text-white" : "bg-brand text-white",
          markClassName,
        )}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none">
          <rect
            x="5"
            y="3.5"
            width="14"
            height="17"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {wordmark ? (
        <span
          className={cn(
            "text-[17px] font-semibold tracking-tight",
            inverted ? "text-white" : "text-ink",
          )}
        >
          InvoiceFlow
        </span>
      ) : (
        <span className="sr-only">InvoiceFlow</span>
      )}
    </div>
  );
}
