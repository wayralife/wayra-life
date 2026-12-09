"use client";

import { useState, useTransition } from "react";
import { saveAdminNote } from "@/app/[locale]/admin/orders/actions";

export default function AdminNoteForm({
  orderId,
  initialNote,
}: {
  orderId: string;
  initialNote: string | null;
}) {
  const [note, setNote] = useState(initialNote ?? "");
  const [saved, setSaved] = useState(initialNote ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveAdminNote(orderId, note);
      if (result.ok) {
        setSaved(note);
        setMessage("Saved.");
      } else {
        setMessage(`Error: ${result.message}`);
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        maxLength={5000}
        placeholder="Only visible to admins — e.g. packed with extra sample, customer asked for no invoice in parcel…"
        className="rounded-md border border-black/15 px-3 py-2"
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending || note === saved}
          className="rounded-md border border-black/15 px-3 py-1.5 disabled:opacity-40"
        >
          {isPending ? "Saving…" : "Save note"}
        </button>
        {message && <span className="text-black/50">{message}</span>}
      </div>
    </div>
  );
}
