import { cn } from "@/lib/utils";

export function RefCard({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("ref-card", className)} {...props}>
      {children}
    </div>
  );
}

export function SectionTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h2 className={cn("section-title", className)}>{children}</h2>
  );
}