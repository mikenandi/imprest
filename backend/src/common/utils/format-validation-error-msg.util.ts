/**
 * Converts technical validation error messages into simplified, user-friendly text.
 *
 * @param rawErrorMessage The detailed error message from a validation error.
 * @returns A user-friendly explanation suitable for end-users.
 */
export function formatValidationErrorUtil(rawErrorMessage: string): string {
  // Default fallback message
  let message = `There was a problem with the information you submitted. Please check your input and try again.`;

  // Match: Invalid value for argument `fieldName`: Provided X. Expected Y.
  const invalidValueMatch = rawErrorMessage.match(
    /Invalid value for argument `([^`]+)`: Provided (.+?)\. Expected (.+?)\./,
  );

  if (invalidValueMatch) {
    const [, fieldName, , expectedType] = invalidValueMatch;

    if (expectedType.toLowerCase().includes('date')) {
      message = `The date you entered for '${fieldName}' seems incorrect. Please use a valid date format (e.g. YYYY-MM-DD).`;
    } else if (expectedType.toLowerCase().includes('string')) {
      message = `The value for '${fieldName}' must be text.`;
    } else if (expectedType.toLowerCase().includes('int')) {
      message = `The value for '${fieldName}' must be a number.`;
    } else {
      message = `The value for '${fieldName}' is not valid. Expected a ${expectedType.toLowerCase()}.`;
    }
  }

  // Match: Unknown argument `fieldName`. Did you mean `suggestion`?
  else if (rawErrorMessage.includes('Unknown argument')) {
    const unknownArgMatch = rawErrorMessage.match(
      /Unknown argument `([^`]+)`(?:\. Did you mean `([^`]+)`)?/,
    );

    if (unknownArgMatch) {
      const [, unknownField, suggestion] = unknownArgMatch;
      message = suggestion
        ? `The field '${unknownField}' is not recognized. Did you mean '${suggestion}'?`
        : `The field '${unknownField}' is not recognized. Please check your input.`;
    }
  }

  return message;
}
