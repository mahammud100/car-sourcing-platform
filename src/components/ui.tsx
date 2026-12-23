import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "line" }) {
  const styles = {
    primary: "bg-[#3dd68c] text-[#062214] hover:bg-[#62e3a4]",
    ghost: "bg-transparent text-[#eef1f6] hover:bg-white/5",
    danger: "bg-[#3a1c1c] text-[#ef6b6b] hover:bg-[#4a2424]",
    line: "border border-[#2a2f3a] bg-[#161922] text-[#eef1f6] hover:border-[#3dd68c]/50",
  }[variant];
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-[#2a2f3a] bg-[#0d1016] px-3 py-2 text-sm text-[#eef1f6] outline-none focus:border-[#3dd68c]/60 ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-[#2a2f3a] bg-[#0d1016] px-3 py-2 text-sm text-[#eef1f6] outline-none focus:border-[#3dd68c]/60 ${props.className ?? ""}`}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-[#2a2f3a] bg-[#0d1016] px-3 py-2 text-sm text-[#eef1f6] outline-none focus:border-[#3dd68c]/60 ${props.className ?? ""}`}
    />
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "blue" }) {
  const map = {
    neutral: "border-[#2a2f3a] text-[#c5ccd8]",
    green: "border-[#1d4a36] text-[#3dd68c]",
    amber: "border-[#5a4720] text-[#e0b15a]",
    red: "border-[#5a2424] text-[#ef6b6b]",
    blue: "border-[#243656] text-[#7aa2ff]",
  }[tone];
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] uppercase tracking-wide ${map}`}>{children}</span>;
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="panel p-4">
      <div className="text-xs uppercase tracking-[0.16em] text-[#9aa3b2]">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      {hint ? <div className="mt-1 text-xs text-[#9aa3b2]">{hint}</div> : null}
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="panel flex flex-col items-start gap-3 p-8">
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="max-w-xl text-sm text-[#9aa3b2]">{body}</p>
      {action}
    </div>
  );
}

export function PageHeader({ kicker, title, body, actions }: { kicker?: string; title: string; body?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {kicker ? <div className="text-xs uppercase tracking-[0.2em] text-[#3dd68c]">{kicker}</div> : null}
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{title}</h1>
        {body ? <p className="mt-2 max-w-3xl text-sm text-[#9aa3b2]">{body}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs text-[#9aa3b2]">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
