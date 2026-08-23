import styles from "./skeleton.module.css";

export default function Skeleton({
  className = "",
}: {
  className?: string;
}): React.JSX.Element {
  return <div className={`${styles.skeleton} ${className}`.trim()} />;
}
