import type { ReactNode, Ref } from "react";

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
  return (
    <section
      ref={sectionRef}
      className={`box-border mx-auto w-full max-w-6xl px-5 py-4 md:px-8 md:py-6 ${allowOverflow ? "overflow-visible" : "overflow-x-hidden"} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
