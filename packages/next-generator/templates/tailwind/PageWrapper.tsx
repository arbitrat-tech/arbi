import type { ReactNode } from "react";

export default function PageWrapper({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}): React.JSX.Element {
  return <main className={`box-border flex min-h-dvh w-full flex-col overflow-x-hidden ${className}`.trim()}>{children}</main>;
}
