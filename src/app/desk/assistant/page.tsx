"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button, PageHeader, Textarea } from "@/components/ui";
import { answerAssistant } from "@/lib/assistant";
import { workspaceListing, workspaceListings } from "@/lib/listings";
import { useStore } from "@/lib/store";

const prompts = [
  "Show me five profitable BMWs under £5,000",
  "Which saved car has the highest expected return?",
  "How much should I bid on a Mercedes?",
  "Category N cars with profit over £2,000",
  "Compare three vehicles",
  "Which cars are approaching auction close?",
  "How much money is invested in stock?",
];

export default function AssistantPage() {
  const { workspace } = useStore();
  const [question, setQuestion] = useState(prompts[0]!);
  const [answer, setAnswer] = useState<ReturnType<typeof answerAssistant> | null>(null);
  if (!workspace) return null;

  function ask(event?: FormEvent) {
    event?.preventDefault();
    if (!workspace) return;
    setAnswer(answerAssistant(question, workspaceListings(workspace), workspace.watchlist, workspace.inventory, workspace.agents));
  }

  return (
    <div>
      <PageHeader kicker="Assistant" title="Ask the desk" body="Answers come from stored platform data and calculations. The assistant does not invent live market numbers." />
      <div className="mb-4 flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <button key={prompt} className="rounded-full border border-[#2a2f3a] px-3 py-1 text-xs" onClick={() => setQuestion(prompt)}>
            {prompt}
          </button>
        ))}
      </div>
      <form onSubmit={ask} className="panel space-y-3 p-4">
        <Textarea rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} />
        <Button type="submit">Ask</Button>
      </form>
      {answer ? (
        <div className="panel mt-4 space-y-3 p-4">
          <p>{answer.text}</p>
          <div className="flex flex-wrap gap-2">
            {answer.listingIds.map((id) => {
              const listing = workspaceListing(workspace, id);
              return listing ? (
                <Link key={id} href={`/desk/vehicles/${id}`} className="text-sm text-[#3dd68c]">
                  {listing.make} {listing.model} {listing.registration}
                </Link>
              ) : null;
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
