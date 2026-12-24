"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { brand } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { Button, Field, Input } from "@/components/ui";

export function LoginForm({
  defaultEmail,
  defaultPassword,
  hints,
}: {
  defaultEmail: string;
  defaultPassword: string;
  hints: { email: string; password: string; role: string }[];
}) {
  const { login } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(defaultPassword);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = await login(email, password);
    if (result) setError(result);
    else router.push("/desk");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#07080a] px-4 text-[#eef1f6]">
      <form onSubmit={onSubmit} className="panel w-full max-w-md space-y-4 p-6">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-[#3dd68c]">DEMO login</div>
          <h1 className="mt-2 text-2xl font-semibold">{brand.name} desk</h1>
          <p className="mt-2 text-sm text-[#9aa3b2]">
            Demo accounts only. Marketplace passwords are never requested or stored.
          </p>
        </div>
        <Field label="Email">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </Field>
        <Field label="Password">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </Field>
        {error ? <p className="text-sm text-[#ef6b6b]">{error}</p> : null}
        <Button type="submit" className="w-full">Enter desk</Button>
        <div className="space-y-1 text-xs text-[#9aa3b2]">
          {hints.map((hint) => (
            <div key={hint.email}>
              {hint.role === "owner" ? "Owner" : "Isolated buyer"}: {hint.email} / {hint.password}
            </div>
          ))}
        </div>
      </form>
    </div>
  );
}
