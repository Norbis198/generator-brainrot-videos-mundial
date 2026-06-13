export interface ValidationResult {
  valid: boolean;
  error?: string;
  value?: string;
}

export function validateGenerateInput(input: unknown): ValidationResult {
  if (input === undefined || input === null) {
    return { valid: false, error: "Input is required." };
  }

  if (typeof input !== "string") {
    return { valid: false, error: "Input must be a string." };
  }

  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: "Input cannot be empty." };
  }

  if (trimmed.length < 3) {
    return {
      valid: false,
      error: "Input is too short. Please describe your football idea.",
    };
  }

  if (trimmed.length > 500) {
    return {
      valid: false,
      error: "Input is too long. Keep it under 500 characters.",
    };
  }

  return { valid: true, value: trimmed };
}
