import { GuideView } from "@/components/parents/GuideView";
import { ParentsShell } from "@/components/parents/ParentsShell";

export default function ParentsGuidePage() {
  return (
    <ParentsShell tab="guide">
      <GuideView />
    </ParentsShell>
  );
}
