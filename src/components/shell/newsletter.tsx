"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import styles from "./newsletter.module.css";

/** Nothing is sent or saved. The field has no name, so even without JavaScript the address is not submitted. */
export function Newsletter() {
  const [done, setDone] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setDone(true);
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label htmlFor="newsletter-email" className="body-sm">
        Email address
      </label>
      <div className={styles.row}>
        <input id="newsletter-email" type="email" required autoComplete="email" className={styles.input} onInput={() => setDone(false)} />
        <Button type="submit" variant="dark">
          Sign up
        </Button>
      </div>
      <p role="status" className={`body-sm ${styles.status}`}>
        {done && "Concept store: nothing was sent or stored."}
      </p>
    </form>
  );
}
