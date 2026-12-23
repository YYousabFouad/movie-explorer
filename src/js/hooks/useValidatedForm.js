import { useState } from "react";

/**
 * Manage accessible validation state, error linking, success feedback, and reset
 * for an uncontrolled React form using a pure validator.
 * @param {{
 *   validate: (payload: Record<string, unknown>) => { isValid: boolean, message: string, field: string | null },
 *   successMessage: string,
 *   onSuccess?: (payload: Record<string, string>) => void,
 *   onInvalid?: (result: { isValid: boolean, message: string, field: string | null }, payload: Record<string, string>) => void,
 * }} config
 */
export function useValidatedForm({ validate, successMessage, onSuccess, onInvalid }) {
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const getFieldProps = (field, errorId) =>
    error?.field === field
      ? { "aria-invalid": "true", "aria-describedby": errorId }
      : {};

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const result = validate(payload);

    if (!result.isValid) {
      setSuccess(false);
      setError(result);
      onInvalid?.(result, payload);
      const fieldElement = result.field ? form.elements.namedItem(result.field) : null;
      if (fieldElement && typeof fieldElement.focus === "function") {
        fieldElement.focus();
      }
      return;
    }

    setError(null);
    setSuccess(true);
    onSuccess?.(payload);
    form.reset();
  };

  return {
    error,
    errorMessage: error?.message ?? "",
    invalidField: error?.field ?? null,
    success,
    successMessage,
    handleSubmit,
    getFieldProps,
  };
}
