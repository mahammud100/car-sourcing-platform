"use client";

import { Button, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function TeamPage() {
  const { workspace, reset } = useStore();
  if (!workspace) return null;
  return (
    <div>
      <PageHeader kicker="Team" title="Roles and activity" body="Demo roles: owner, buyer, analyst, viewer. One user cannot open another user's workspace." actions={<Button variant="line" onClick={reset}>Reset demo data</Button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-4">
          <h2 className="mb-3 font-medium">Team accounts</h2>
          <ul className="space-y-2 text-sm">
            {workspace.team.map((member) => (
              <li key={member.id} className="flex justify-between border-b border-[#2a2f3a] py-2">
                <span>{member.name}<div className="text-xs text-[#9aa3b2]">{member.email}</div></span>
                <span className="uppercase text-xs text-[#3dd68c]">{member.role}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-4">
          <h2 className="mb-3 font-medium">Activity log</h2>
          <ul className="space-y-2 text-sm">
            {workspace.activity.map((item) => (
              <li key={item.id}>
                <div>{item.action} · {item.actor}</div>
                <div className="text-xs text-[#9aa3b2]">{item.detail}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
