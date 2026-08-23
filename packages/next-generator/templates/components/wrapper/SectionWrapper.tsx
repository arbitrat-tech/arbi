import type { ReactNode, Ref } from "react";
import styles from "./section-wrapper.module.css";

export default function SectionWrapper({
  children,
  className = "",
  allowOverflow = false,
  sectionRef,
}: {
  children: ReactNode;
  className?: string;
  allowOverflow?: boolean;
  sectionRef?: Ref<HTMLElement>;
}): React.JSX.Element {
  const overflowClass = allowOverflow ? styles.allowOverflow : styles.clipOverflow;

  return (
    <section ref={sectionRef} className={`${styles.section} ${overflowClass} ${className}`.trim()}>
      {children}
    </section>
  );
}
