type Tone = "success" | "warning" | "error" | "info" | "neutral";

const TONES: Record<string, Tone> = {
  successful: "success",
  success: "success",
  completed: "success",
  confirmed: "success",
  approved: "success",
  active: "success",
  "switched on": "success",
  paid: "success",
  due: "warning",
  pending: "warning",
  waiting: "warning",
  processing: "info",
  failed: "error",
  rejected: "error",
  reversed: "error",
};

/** A status as a colored dot and its word, the same in every table. */
export const StatusWord = ({ status }: { status?: string | null }) => {
  if (!status) return null;
  const tone = TONES[status.toLowerCase()] || "neutral";

  return <span className={`status-word status-word--${tone}`}>{status}</span>;
};
