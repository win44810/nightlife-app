interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function ImageInput({ label, value, onChange, placeholder }: Props) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-400">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "https://..."}
          className="flex-1 rounded-xl bg-midnight-800/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none border border-white/5 focus:border-neon-cyan/50 transition"
        />
        {value && (
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10">
            <img src={value} alt="preview" className="h-full w-full object-cover" />
          </div>
        )}
      </div>
    </div>
  );
}
