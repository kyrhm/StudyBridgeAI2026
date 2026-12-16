import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export type Choice = { value: string | number; label: ReactNode; hint?: ReactNode; icon?: ReactNode; text?: string };

/** Modern, accessible replacement for <select>: button + listbox popover. */
export function Select({
  value,
  options,
  onChange,
  label,
  ariaLabel,
  name,
  icon,
  compact = false,
  className = "",
}: {
  value: string | number;
  options: Choice[];
  onChange: (v: any) => void;
  label?: ReactNode;
  ariaLabel?: string;
  name?: string;
  icon?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const current = options[index];

  useEffect(() => {
    if (!open) return;
    setActive(index);
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    requestAnimationFrame(() => list.current?.focus());
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function pick(i: number) {
    const o = options[i];
    if (!o) return;
    setOpen(false);
    if (o.value !== value) onChange(o.value);
    root.current?.querySelector<HTMLButtonElement>(".select-trigger")?.focus();
  }

  function keys(e: React.KeyboardEvent) {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape" || e.key === "Tab") { setOpen(false); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a >= last ? 0 : a + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? last : a - 1)); }
    if (e.key === "Home") { e.preventDefault(); setActive(0); }
    if (e.key === "End") { e.preventDefault(); setActive(last); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
  }

  return (
    <div ref={root} className={"select" + (compact ? " compact" : "") + (open ? " open" : "") + (className ? " " + className : "")} onKeyDown={keys}>
      {label && <span className="select-label" id={id + "l"}>{label}</span>}
      {name && <input type="hidden" name={name} value={String(value)} />}
      <button
        type="button"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : label ? id + "l " + id + "v" : undefined}
        onClick={() => setOpen(!open)}
      >
        {icon}
        {current?.icon}
        <span className="select-value" id={id + "v"} dir="auto">{current?.label}</span>
        <ChevronDown className="select-chevron" />
      </button>
      {open && (
        <ul
          ref={list}
          className="select-menu"
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={id + "o" + active}
          aria-label={ariaLabel}
        >
          {options.map((o, i) => (
            <li
              key={String(o.value)}
              id={id + "o" + i}
              role="option"
              aria-selected={o.value === value}
              className={i === active ? "hover" : ""}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
              dir="auto"
            >
              {o.icon}
              <span className="select-option">
                <span>{o.label}</span>
                {o.hint && <small>{o.hint}</small>}
              </span>
              {o.value === value && <Check className="select-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
