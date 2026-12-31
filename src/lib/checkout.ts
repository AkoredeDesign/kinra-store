/* The demo checkout form without React. Its values are never sent or stored. */

export const COUNTRIES = ["United States", "United Kingdom", "Canada", "Australia", "Nigeria"];

interface Field {
  label: string;
  /** The error when it is empty; optional fields have none. */
  missing?: string;
}

export const checkoutFields = {
  email: { label: "Email", missing: "Enter an email address." },
  name: { label: "Full name", missing: "Enter a full name." },
  address: { label: "Address", missing: "Enter an address." },
  apartment: { label: "Apartment (optional)" },
  city: { label: "City", missing: "Enter a city." },
  region: { label: "State or region", missing: "Enter a state or region." },
  postalCode: { label: "Postal code", missing: "Enter a postal code." },
  country: { label: "Country", missing: "Select a country." },
} satisfies Record<string, Field>;

export type CheckoutField = keyof typeof checkoutFields;
export type CheckoutValues = Record<CheckoutField, string>;
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

/** In the order of the form. */
export const fieldNames = Object.keys(checkoutFields) as CheckoutField[];
export const emptyValues = Object.fromEntries(fieldNames.map((field) => [field, ""])) as CheckoutValues;

export function checkField(field: CheckoutField, given: string): string | undefined {
  const value = given.trim();
  const { missing }: Field = checkoutFields[field];
  if (!value) return missing;
  if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(value)) return "Enter an email address in the form name@example.com.";
  return undefined;
}

export function checkValues(values: CheckoutValues): CheckoutErrors {
  return Object.fromEntries(fieldNames.flatMap((field) => {
    const error = checkField(field, values[field]);
    return error ? [[field, error]] : [];
  }));
}
