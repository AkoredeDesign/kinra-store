"use client";

import { useId, useRef, useState, type FormEvent } from "react";
// The same fields as the checkout.
import fields from "@/components/checkout/checkout-form.module.css";
import { Button } from "@/components/ui/Button";
import { ChevronIcon } from "@/components/ui/icons";
import type { contactForm } from "@/data/content";
import { checkField as checkCheckoutField } from "@/lib/checkout";
import styles from "./contact-form.module.css";

const NAMES = ["name", "email", "topic", "message"] as const;
type Name = (typeof NAMES)[number];
type Errors = Partial<Record<Name, string>>;

const EMPTY: Record<Name, string> = { name: "", email: "", topic: "", message: "" };

/**
 * A demonstration: the values live in this component only and go nowhere. The
 * fields have no name, so not even the browser could submit them, and it is
 * asked not to fill them with the visitor's real details.
 */
export function ContactForm({ copy }: { copy: typeof contactForm }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const invalid = NAMES.filter((name) => errors[name]);
  const inputId = (name: Name) => `${id}-${name}`;
  const focusField = (name: Name) => form.current?.querySelector<HTMLElement>(`[data-field="${name}"]`)?.focus();
  const toCheck = (count: number) => `${count} ${count === 1 ? "field needs" : "fields need"} attention`;

  function check(name: Name, value: string): string | undefined {
    if (name === "email") return checkCheckoutField("email", value);
    return value.trim() ? undefined : copy[name].missing;
  }

  function change(name: Name, value: string) {
    setDone(false);
    setValues((before) => ({ ...before, [name]: value }));
    // An error goes as soon as it is put right; a new one waits for the next try.
    if (errors[name]) setErrors((before) => ({ ...before, [name]: check(name, value) }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = Object.fromEntries(NAMES.map((name) => [name, check(name, values[name])]));
    const wrong = NAMES.filter((name) => found[name]);
    setErrors(found);
    setMessage(wrong.length ? `${toCheck(wrong.length)}.` : "");
    setDone(!wrong.length);
    if (wrong[0]) focusField(wrong[0]);
    else setValues(EMPTY);
  }

  function field(name: Name) {
    const error = errors[name];
    const shared = {
      id: inputId(name),
      "data-field": name,
      value: values[name],
      "aria-required": true,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${inputId(name)}-error` : undefined,
      onChange: (event: { target: { value: string } }) => change(name, event.target.value),
    };
    return (
      <div className={fields.field}>
        <label htmlFor={inputId(name)} className="label">
          {copy[name].label}
        </label>
        {name === "topic" ? (
          <span className={fields.select}>
            <select {...shared} className={fields.input}>
              <option value="">{copy.topic.placeholder}</option>
              {copy.topic.options.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
            <ChevronIcon />
          </span>
        ) : name === "message" ? (
          <textarea {...shared} rows={6} maxLength={2000} autoComplete="off" className={`${fields.input} ${styles.message}`} />
        ) : (
          <input {...shared} type={name === "email" ? "email" : "text"} maxLength={120} autoComplete="off" className={fields.input} />
        )}
        {error && (
          <p id={`${inputId(name)}-error`} className={`body-sm ${fields.error}`}>
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form ref={form} className={styles.form} aria-label="Contact" autoComplete="off" noValidate onSubmit={submit}>
      <p role="status" className="visually-hidden">
        {message}
      </p>
      {invalid.length > 0 && (
        <section className={fields.problems} aria-labelledby={`${id}-problems`}>
          <h2 id={`${id}-problems`} className="label">
            {toCheck(invalid.length)}
          </h2>
          <ul>
            {invalid.map((name) => (
              <li key={name}>
                <a
                  href={`#${inputId(name)}`}
                  onClick={(event) => {
                    event.preventDefault();
                    focusField(name);
                  }}
                >
                  {copy[name].label}: {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className={fields.fields}>
        {field("name")}
        {field("email")}
      </div>
      {field("topic")}
      {field("message")}
      <div className={fields.place}>
        <Button type="submit" variant="solid">
          {copy.submit}
        </Button>
      </div>
      <p role="status" className={styles.success}>
        {done && copy.success}
      </p>
      <p className={`body-sm ${fields.muted}`}>{copy.warning}</p>
    </form>
  );
}
