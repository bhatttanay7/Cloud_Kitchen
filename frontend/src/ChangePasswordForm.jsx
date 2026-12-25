import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { api } from "./api";

export default function ChangePasswordForm({ notify }) {
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState({});

  function toggle(field) {
    setVisible((current) => ({ ...current, [field]: !current[field] }));
  }

  function passwordInput(name, autocomplete, label) {
    return (
      <label>
        {label}
        <span className="password-field">
          <input name={name} type={visible[name] ? "text" : "password"} autoComplete={autocomplete} minLength={name === "currentPassword" ? 1 : 8} maxLength={128} required />
          <button type="button" className="password-toggle" onClick={() => toggle(name)} aria-label={`${visible[name] ? "Hide" : "Show"} ${label.toLowerCase()}`} aria-pressed={Boolean(visible[name])}>
            {visible[name] ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>
    );
  }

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
        {passwordInput("currentPassword", "current-password", "Current password")}
        {passwordInput("newPassword", "new-password", "New password")}
        {passwordInput("confirmPassword", "new-password", "Confirm new password")}
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Update password"} <ArrowRight size={16} />
        </button>
      </form>
    </section>
  );
}
