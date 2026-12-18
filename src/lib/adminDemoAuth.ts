export const ADMIN_AUTH_KEY = "purvita_admin_authenticated";
export const DEV_ADMIN_AUTH_VALUE = "dev-test";

export function isDevAdminCredentials(email: string, password: string): boolean {
  return (
    import.meta.env.DEV &&
    email.trim().toLowerCase() === "admin123@gmail.com" &&
    password === "admin@123"
  );
}

export function isDevAdminSession(): boolean {
  return (
    import.meta.env.DEV &&
    sessionStorage.getItem(ADMIN_AUTH_KEY) === DEV_ADMIN_AUTH_VALUE
  );
}
