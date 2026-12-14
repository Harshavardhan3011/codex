import { useState } from "react";
import { minimumPasswordLength } from "../../schemas/authentication";

export function PasswordField() {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label className="field">
        Password
        <input
          required
          minLength={minimumPasswordLength}
          type={visible ? "text" : "password"}
          placeholder="Fictitious password only"
        />
      </label>
      <button
        type="button"
        className="button secondary"
        onClick={() => setVisible(!visible)}
        aria-pressed={visible}
      >
        Show password
      </button>
    </div>
  );
}
