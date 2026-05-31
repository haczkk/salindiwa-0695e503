import { cn } from "@/lib/utils";

type FadeInProps = {
  children: React.ReactNode;
  className?: string;
  /** Delay in seconds before animation starts */
  delay?: number;
  as?: "div" | "section" | "article" | "main" | "header" | "li";
} & React.HTMLAttributes<HTMLElement>;

export function FadeIn({ children, className, delay = 0, as: Tag = "div", style, ...props }: FadeInProps) {
  return (
    <Tag
      className={cn("animate-fade-up", className)}
      style={{ ...style, ...(delay > 0 ? { animationDelay: `${delay}s` } : undefined) }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Stagger delay helper: pass card index for subtle sequential entrance */
export function staggerDelay(index: number, base = 0.08) {
  return index * base;
}
