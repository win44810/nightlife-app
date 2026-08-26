interface Props {
  label: string;
  selected: string[];
  onChange: (v: string[]) => void;
  options: string[];
  accent?: "cyan" | "pink";
}

export function TagPicker({ label, selected, onChange, options, accent = "cyan" }: Props) {
  const toggle = (opt: string) => {
    if (selected.includes(opt)) onChange(selected.filter((o) => o !== opt));
    else onChange([...selected, opt]);
  };
  const colorClass =
    accent === "cyan"
      ? "bg-neon-cyan/20 text-cyan-300 neon-border-cyan"
      : "bg-neon-pink/20 text-pink-300 neon-border-pink";
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-400">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            type="button"
            key={opt}
            onClick={() => toggle(opt)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
              selected.includes(opt) ? colorClass : "glass text-slate-400"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
