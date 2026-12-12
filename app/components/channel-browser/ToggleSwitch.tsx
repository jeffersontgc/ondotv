interface ToggleSwitchProps {
  label: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
}

export const ToggleSwitch = ({ label, isChecked, onChange }: ToggleSwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={isChecked}
    onClick={() => onChange(!isChecked)}
    className="flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded-lg text-sm text-muted transition-colors duration-150 hover:text-foreground"
  >
    {label}
    <span
      aria-hidden
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
        isChecked ? "bg-primary" : "bg-surface-hover ring-1 ring-border"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform duration-200 ${
          isChecked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </span>
  </button>
);
