import { ParentsShell } from "@/components/parents/ParentsShell";
import { SettingsView } from "@/components/parents/SettingsView";

export default function ParentsSettingsPage() {
  return (
    <ParentsShell tab="settings">
      <SettingsView />
    </ParentsShell>
  );
}
