const EMAIL = /^\S+@\S+\.\S+$/;
export const MIN_PASSWORD = 8;

export const checkEmail = (email) => (EMAIL.test(email.trim()) ? '' : 'Informe um e-mail válido.');

export const checkNewPassword = (password) =>
  password.length >= MIN_PASSWORD ? '' : `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`;

export function firstInvalid(checks) {
  const [field, message] = Object.entries(checks).find(([, text]) => text) ?? [];
  return field ? { [field]: message } : null;
}

export function focusInvalid(form) {
  requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());
}
