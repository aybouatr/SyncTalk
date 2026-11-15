export type Tab = "overview" | "edit" | "password" | "interests";
export const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "calendar" },
  { id: "edit", label: "Edit Profile", icon: "pencil" },
  { id: "password", label: "Change Password", icon: "lock" },
  { id: "interests", label: "Interests", icon: "star" },
];

export const MAX_SIZE = 5 * 1024 * 1024;
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const FLAG_BOX =
  "grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl leading-none shadow-sm ring-1 ring-slate-100";

export type Passwords = { old: string; new: string; confirm: string };

export type PasswordStatus = { type: "error" | "success"; message: string } | null;

export const EMPTY_PASSWORDS: Passwords = { old: "", new: "", confirm: "" };

export function getPasswordRules(passwords: Passwords) {
  const passwordsMatch = passwords.new !== "" && passwords.new === passwords.confirm;
  return [
    { label: "At least 8 characters", ok: passwords.new.length >= 8 },
    { label: "Different from your old password", ok: passwords.new !== "" && passwords.new !== passwords.old },
    { label: "Both new passwords match", ok: passwordsMatch },
  ];
}