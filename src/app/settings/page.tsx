import { SettingsRows } from "@/components/settings-rows";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="page">
      <p className="page__lede">
        Quiet preferences. Change them once, then forget them. The theme picker
        lives in the gear icon, top right.
      </p>

      <section>
        <div className="section-title">
          <h2>Account</h2>
          <small>Personal · synced</small>
        </div>
        <SettingsRows />
      </section>
    </div>
  );
}
