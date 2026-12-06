export type FieldErrorKey =
  | 'invalidEmail'
  | 'weakPassword'
  | 'passwordMismatch'
  | 'termsRequired'
  | 'invalidInput';

/** Turns the zod issue path into the message key shown under the field. */
export function fieldErrorKey(field: string | null | undefined): FieldErrorKey {
  switch (field) {
    case 'email':
      return 'invalidEmail';
    case 'password':
      return 'weakPassword';
    case 'confirmPassword':
      return 'passwordMismatch';
    case 'terms':
      return 'termsRequired';
    default:
      return 'invalidInput';
  }
}
