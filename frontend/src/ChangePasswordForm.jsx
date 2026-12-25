import { useState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { api } from "./api";

export default function ChangePasswordForm({ notify }) {
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.newPassword !== data.confirmPassword) {
      notify("Your new passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await api("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(data),
      });
      form.reset();
      notify("Your password has been changed.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not change your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="password-change-card">
      <div className="password-change-heading">
        <span className="state-icon"><LockKeyhole size={19} /></span>
        <div>
          <h2>Change your password</h2>
          <p>Confirm your current password, then choose a new one.</p>
        </div>
      </div>
      <form className="password-change-form" onSubmit={submit}>
        <label>
          Current password
          <input name="currentPassword" type="password" autoComplete="current-password" minLength={1} maxLength={128} required />
        </label>
        <label>
          New password
          <input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
        </label>
        <label>
          Confirm new password
          <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
        </label>
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Update password"} <ArrowRight size={16} />
        </button>
      </form>
    </section>
  );
}
