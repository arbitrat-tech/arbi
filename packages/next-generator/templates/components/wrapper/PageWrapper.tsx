import type { ReactNode } from "react";
import styles from "./page-wrapper.module.css";

export default function PageWrapper({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}): React.JSX.Element {
  return <main className={`${styles.page} ${className}`.trim()}>{children}</main>;
}
