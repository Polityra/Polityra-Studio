export type TileTone = "light" | "grape" | "ink";

const tones: Record<TileTone, string> = {
  light: "bg-surface border border-line",
  grape: "bg-grape/10 border border-grape/20",
  ink: "bg-night text-white",
};

export function Tile({
  className,
  title,
  text,
  children,
  tone = "light",
}: {
  className?: string;
  title: string;
  text: string;
  children?: React.ReactNode;
  tone?: TileTone;
}) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-3xl p-7 sm:p-8 ${tones[tone]} ${className ?? ""}`}>
      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
      <p className={`mt-2 max-w-md text-[15px] leading-6 ${tone === "ink" ? "text-white/65" : "text-muted"}`}>{text}</p>
      {children && <div className="mt-7 flex-1">{children}</div>}
    </div>
  );
}
