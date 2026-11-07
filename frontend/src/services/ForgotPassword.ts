export type ResetPasswordData = {
  email: string;
  verivecationCode: string;
  passWord: string;
};

type SendEmailData = {
  email: string;
};

export async function SendEmail(body: SendEmailData) {
  return fetch("/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function ResetPassword(body: ResetPasswordData) {
  return fetch("/api/auth/verify-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}