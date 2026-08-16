export function Divider() {
  return (
    <div className="relative my-2 py-3">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-white/20"></div>
      </div>
      <div className="relative flex justify-center">
        <span className="px-4 py-0.5 text-[10px] font-mono font-extrabold uppercase text-neutral-400 tracking-[0.2em] bg-[#12100E] rounded-full border border-white/10 shadow-sm">
          or continue with
        </span>
      </div>
    </div>
  );
}

export function SocialButtons() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <button
        type="button"
        className="flex items-center justify-center space-x-3 py-3.5 border border-line rounded-2xl bg-bg-elevated/40 hover:bg-bg-elevated transition-colors cursor-pointer text-ink font-semibold text-xs shadow-sm"
      >
        <i className="fa-brands fa-google text-sm text-accent"></i>
        <span>Google</span>
      </button>
      <button
        type="button"
        className="flex items-center justify-center space-x-3 py-3.5 border border-line rounded-2xl bg-bg-elevated/40 hover:bg-bg-elevated transition-colors cursor-pointer text-ink font-semibold text-xs shadow-sm"
      >
        <i className="fa-brands fa-apple text-sm text-ink"></i>
        <span>Apple</span>
      </button>
    </div>
  );
}

export function InputField({
  icon: IconComponent,
  iconClass,
  type = "text",
  placeholder,
  value,
  onChange,
  rightSlot,
  required = false,
}) {
  return (
    <div className="relative">
      {iconClass ? (
        <i
          className={`${iconClass} absolute left-4 top-1/2 -translate-y-1/2 text-accent text-sm`}
        ></i>
      ) : IconComponent ? (
        <IconComponent className="absolute left-4 top-1/2 -translate-y-1/2 text-accent w-4 h-4" />
      ) : null}

      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full pl-12 pr-12 py-4 rounded-2xl form-input text-sm font-semibold text-ink focus:outline-none"
      />

      {rightSlot && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-accent transition-colors">
          {rightSlot}
        </div>
      )}
    </div>
  );
}
