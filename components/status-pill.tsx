import type { PromptStatus, VideoJobStatus } from "@/lib/types";

type StatusPillProps = {
  status: PromptStatus | VideoJobStatus | "mock";
};

const statusLabels: Record<StatusPillProps["status"], string> = {
  draft: "Draft",
  awaiting_approval: "Awaiting Approval",
  approved: "Approved",
  queued: "Queued",
  rendering: "Rendering",
  complete: "Complete",
  mock: "Mock Mode"
};

export function StatusPill({ status }: StatusPillProps) {
  return <span className={`status-pill status-${status}`}>{statusLabels[status]}</span>;
}
