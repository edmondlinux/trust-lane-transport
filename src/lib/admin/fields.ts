type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const fieldsOf = (form: HTMLFormElement) =>
  [...form.elements].filter(
    (element): element is Field =>
      !(element instanceof HTMLButtonElement) &&
      Boolean((element as Field).name) &&
      !element.matches(":disabled"),
  );

/** What is wrong with a field, or undefined. `data-missing` is what to say when it's empty. */
function problemWith(field: Field) {
  const { validity } = field;
  // The browser doesn't mind a required field with only spaces in it.
  if (field.required && !validity.badInput && !field.value.trim()) return field.dataset.missing;
  if (validity.valid) return undefined;
  if (validity.typeMismatch) return "Enter an email address, such as ana@example.com.";
  if (validity.badInput) return "Enter a number.";
  if (validity.stepMismatch) return "Enter a whole number.";
  if (validity.rangeOverflow && field.type !== "number") return "This can’t be in the future.";
  if (validity.rangeOverflow) return "This number is too big.";
  if (validity.rangeUnderflow) return "This number is too small.";
  return field.validationMessage;
}

/** Everything that is wrong in a form, by field name. */
export function checkFields(form: HTMLFormElement) {
  const problems: Record<string, string> = {};
  for (const field of fieldsOf(form)) {
    const problem = problemWith(field);
    if (problem) problems[field.name] ??= problem;
  }
  return problems;
}

function valueOf(field: Field) {
  const { type, value, dataset } = field;
  if (type === "checkbox") return (field as HTMLInputElement).checked;
  if (type === "radio" && !(field as HTMLInputElement).checked) return undefined;
  if (type === "password") return value;
  if (!value.trim()) return undefined;
  if (type === "number") return Number(value);
  // Hidden fields hold values that nobody types, such as coordinates.
  if (type === "hidden") return JSON.parse(value) as unknown;
  if (type === "datetime-local") {
    // The input drops the seconds, so a time that wasn't changed stays exactly as it was.
    const same = dataset.iso && value === (field as HTMLInputElement).defaultValue;
    return same ? dataset.iso : new Date(value).toISOString();
  }
  return value.trim();
}

/**
 * Reads a form into the shape the API wants. Fields are named after the API's:
 * "shipper.email" goes into `shipper`, and "via.0.city" into the first item of `via`.
 */
export function readFields<T>(form: HTMLFormElement): T {
  const result: Record<string, unknown> = {};
  for (const field of fieldsOf(form)) {
    const value = valueOf(field);
    if (value === undefined) continue;
    const path = field.name.split(".");
    const last = path.pop()!;
    let target = result;
    path.forEach((key, index) => {
      const isList = /^\d+$/.test(path[index + 1] ?? last);
      target[key] ??= isList ? [] : {};
      target = target[key] as Record<string, unknown>;
    });
    target[last] = value;
  }
  return result as T;
}
