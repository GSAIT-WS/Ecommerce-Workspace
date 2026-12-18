export const ADMIN_AUTH_KEY = "purvita_admin_authenticated";
export const DEV_ADMIN_AUTH_VALUE = "dev-test";

export function isDevAdminAuthConfigured(): boolean {
  return (
    import.meta.env.DEV &&
    Boolean(import.meta.env.VITE_DEV_ADMIN_EMAIL?.trim()) &&
    Boolean(import.meta.env.VITE_DEV_ADMIN_PASSWORD)
  );
}

export function isDevAdminCredentials(email: string, password: string): boolean {
  return (
    isDevAdminAuthConfigured() &&
    email.trim().toLowerCase() === import.meta.env.VITE_DEV_ADMIN_EMAIL.trim().toLowerCase() &&
    password === import.meta.env.VITE_DEV_ADMIN_PASSWORD
  );
}

export function isDevAdminSession(): boolean {
  return (
    import.meta.env.DEV &&
    sessionStorage.getItem(ADMIN_AUTH_KEY) === DEV_ADMIN_AUTH_VALUE
  );
}
