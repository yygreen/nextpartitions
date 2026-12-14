import { cn } from "./cn";
export const LOGO = "https://nextpartitions.com/__l5e/assets-v1/f0cc181a-5245-489b-b371-217b11a9cecc/next-icon.png";

interface BrandLogoProps {
  className?: string;
  variant?: "default" | "onDark";
}

export function BrandLogo({ className, variant = "default" }: BrandLogoProps) {
  const wordmarkColor = variant === "onDark" ? "text-white" : "text-foreground";
  const subColor = variant === "onDark" ? "text-white/70" : "text-muted-foreground";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={LOGO}
        alt="Next Partitions"
        className="h-10 w-10 shrink-0 object-cover"
        aria-hidden="true"
      />
      <div className="flex flex-col leading-none">
        <span className={cn("font-bold text-base tracking-tight", wordmarkColor)}>
          Next Partitions
        </span>
        <span className={cn("text-[10px] uppercase tracking-wider mt-0.5", subColor)}>
          Commercial Partitions
        </span>
      </div>
    </div>
  );
}
