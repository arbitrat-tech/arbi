import styles from "./separator.module.css";

export default function Separator({
  vertical = false,
  className = "",
}: {
  vertical?: boolean;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={`${vertical ? styles.vertical : styles.horizontal} ${className}`.trim()}
    />
  );
}
