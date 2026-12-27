"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { brand } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui";

export function LoginForm({
  accounts,
}: {
  accounts: { id: string; email: string; name: string; role: string }[];
}) {
  const { login } = useStore();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function enter(accountId: string) {
    setPendingId(accountId);
    setError(null);
    const result = await login(accountId);
    setPendingId(null);
    if (result) setError(result);
    else router.push("/desk");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#07080a] px-4 text-[#eef1f6]">
      <div className="panel w-full max-w-md space-y-4 p-6">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-[#3dd68c]">DEMO login</div>
          <h1 className="mt-2 text-2xl font-semibold">{brand.name} desk</h1>
          <p className="mt-2 text-sm text-[#9aa3b2]">
            Choose a labelled demo account. No password is stored in the site files.
          </p>
        </div>
        <div className="space-y-3">
          {accounts.map((account) => (
            <Button
              key={account.id}
              type="button"
              className="w-full"
              disabled={pendingId !== null}
              onClick={() => void enter(account.id)}
            >
              {pendingId === account.id
                ? "Opening desk…"
                : account.role === "owner"
                  ? `Enter as owner · ${account.name}`
                  : `Enter as isolated buyer · ${account.name}`}
            </Button>
          ))}
        </div>
        {error ? <p className="text-sm text-[#ef6b6b]">{error}</p> : null}
        <div className="space-y-1 text-xs text-[#9aa3b2]">
          {accounts.map((account) => (
            <div key={account.email}>
              {account.role === "owner" ? "Owner" : "Isolated buyer"}: {account.email}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
