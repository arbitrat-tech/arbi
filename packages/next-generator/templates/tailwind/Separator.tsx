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
      className={`${vertical ? "w-px self-stretch bg-current opacity-20" : "h-px w-full bg-current opacity-20"} ${className}`.trim()}
    />
  );
}
