"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronIcon } from "@/components/ui/icons";
import { formatShipping } from "@/lib/bag-math";
import {
  checkField,
  checkoutFields,
  checkValues,
  COUNTRIES,
  emptyValues,
  fieldNames,
  type CheckoutErrors,
  type CheckoutField,
} from "@/lib/checkout";
import styles from "./checkout-form.module.css";

const DELIVERY: CheckoutField[] = ["name", "address", "apartment", "city", "region", "postalCode", "country"];

/**
 * The values live in this component only and go nowhere: `onPlace` is not given
 * them. The fields have no name, so not even the browser could submit them, and
 * it is asked not to fill them with the visitor's real details.
 */
export function CheckoutForm({ shipping, onPlace }: { shipping: number; onPlace: () => void }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [message, setMessage] = useState("");

  const invalid = fieldNames.filter((field) => errors[field]);
  const inputId = (field: CheckoutField) => `${id}-${field}`;
  const focusField = (field: CheckoutField) => form.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus();
  const toCheck = (count: number) => `${count} ${count === 1 ? "field needs" : "fields need"} attention`;

  function change(field: CheckoutField, value: string) {
    setValues((before) => ({ ...before, [field]: value }));
    // An error goes as soon as it is put right; a new one waits for the next try.
    if (errors[field]) setErrors((before) => ({ ...before, [field]: checkField(field, value) }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = checkValues(values);
    setErrors(found);
    const wrong = fieldNames.filter((field) => found[field]);
    setMessage(wrong.length ? `${toCheck(wrong.length)}.` : "");
    if (wrong[0]) focusField(wrong[0]);
    else onPlace();
  }

  function field(name: CheckoutField) {
    const { label, missing }: { label: string; missing?: string } = checkoutFields[name];
    const error = errors[name];
    const shared = {
      id: inputId(name),
      "data-field": name,
      value: values[name],
      "aria-required": missing ? true : undefined,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${inputId(name)}-error` : undefined,
      onChange: (event: { target: { value: string } }) => change(name, event.target.value),
    };
    return (
      <div key={name} className={styles.field} data-name={name}>
        <label htmlFor={inputId(name)} className="label">
          {label}
        </label>
        {name === "country" ? (
          <span className={styles.select}>
            <select {...shared} className={styles.input}>
              <option value="">Select a country</option>
              {COUNTRIES.map((country) => (
                <option key={country}>{country}</option>
              ))}
            </select>
            <ChevronIcon />
          </span>
        ) : (
          <input {...shared} type={name === "email" ? "email" : "text"} maxLength={120} autoComplete="off" className={styles.input} />
        )}
        {error && (
          <p id={`${inputId(name)}-error`} className={`body-sm ${styles.error}`}>
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form ref={form} className={styles.form} aria-label="Checkout" autoComplete="off" noValidate onSubmit={submit}>
      <p role="status" className="visually-hidden">
        {message}
      </p>
      {invalid.length > 0 && (
        <section className={styles.problems} aria-labelledby={`${id}-problems`}>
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
                  {checkoutFields[name].label.replace(" (optional)", "")}: {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section} aria-labelledby={`${id}-contact`}>
        <h2 id={`${id}-contact`} className="title-2">
          Contact
        </h2>
        {field("email")}
      </section>

      <section className={styles.section} aria-labelledby={`${id}-delivery`}>
        <h2 id={`${id}-delivery`} className="title-2">
          Delivery
        </h2>
        <div className={styles.fields}>{DELIVERY.map(field)}</div>
      </section>

      <section className={styles.section} aria-labelledby={`${id}-method`}>
        <h2 id={`${id}-method`} className="title-2">
          Delivery method
        </h2>
        <p className={styles.option}>
          <span>Standard delivery</span> <span>{formatShipping(shipping)}</span>
        </p>
      </section>

      <section className={styles.section} aria-labelledby={`${id}-payment`}>
        <h2 id={`${id}-payment`} className="title-2">
          Payment
        </h2>
        <div className={styles.option}>
          <label className={styles.choice}>
            <input type="radio" checked readOnly aria-describedby={`${id}-payment-note`} className={styles.radio} />
            Demo payment (no charge)
          </label>
        </div>
        <p id={`${id}-payment-note`} className={`body-sm ${styles.muted}`}>
          This is a concept store. No payment is taken.
        </p>
      </section>

      <div className={styles.place}>
        <Button type="submit" variant="solid">
          Place demo order
        </Button>
      </div>
    </form>
  );
}
