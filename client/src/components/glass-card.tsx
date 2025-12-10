import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl",
        hover && "transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1",
        className
      )}
    >
      {children}
    </div>
  );
}
