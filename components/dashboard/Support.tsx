import { useState } from "react";
import { submitSupportPreview } from "../../services/support";

export function Support() {
  const [message, setMessage] = useState("");
  return (
    <div className="panel">
      <h2>How can we help?</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setMessage(
            submitSupportPreview(
              String(form.get("subject")),
              String(form.get("message")),
            ),
          );
        }}
      >
        <label className="field">
          Subject
          <input required name="subject" />
        </label>
        <label className="field">
          Message
          <textarea required name="message" />
        </label>
        <button className="button">Submit request</button>
      </form>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
