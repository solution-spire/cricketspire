import { cn } from "@/utils/cn";

export function Card({ children, className, hover }) {
  return (
    <div
      className={cn(
        "card-sporty p-5",
        hover && "transition hover:shadow-card-hover",
        className
      )}
    >
      {children}
    </div>
  );
}
