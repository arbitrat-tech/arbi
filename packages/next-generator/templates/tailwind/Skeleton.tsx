export default function Skeleton({
  className = "",
}: {
  className?: string;
}): React.JSX.Element {
  return <div className={`h-full min-h-4 w-full animate-pulse rounded bg-neutral-200 ${className}`.trim()} />;
}
