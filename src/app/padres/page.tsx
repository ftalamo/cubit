import { ParentsShell } from "@/components/parents/ParentsShell";
import { ProgressView } from "@/components/parents/ProgressView";

export default function ParentsPage() {
  return (
    <ParentsShell tab="progress">
      <ProgressView />
    </ParentsShell>
  );
}
