"use client";

import { useHovaChat } from "@/components/hova-shell";

export function AskHovaButton({ prompt, children }: { prompt: string; children: React.ReactNode }) {
  const { openChat } = useHovaChat();
  return <button type="button" className="primary-button" onClick={() => openChat(prompt)}>{children}</button>;
}
