import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { AlertState, SocialProvider } from "../types/auth";
import { loginUser } from "../services/loginService";
import { setTokens } from "../services/authStorage";


async function ForgotPassword(email: string): Promise<void> {
   const res = await fetch("/api/auth/forgot-password",{
         method:"POST",
         headers: {
            "Contant-type":"application/json"
         },
         body:JSON.stringify({email})
        });
        if (!res.ok)
        {
          console.log("======================>: ", res);
          const data = await res.json();
          console.log("======================>: ", data);
          throw new Error("abaaaaaaaaaaaaaaaah");
        }
   }

export function useLoginActions() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState<AlertState>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const authTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (authTimeoutRef.current) {
        clearTimeout(authTimeoutRef.current);
      }
    };
  }, []);

  const togglePassword = useCallback(() => {
    setShowPassword((visible) => !visible);
  }, []);

  const handleSubmit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice({ kind: "loading", text: "Signing you in..." });

    try {
      const AUTH_TOKENS = await loginUser({ email: email.trim(), password });
      setTokens(AUTH_TOKENS, email.trim());
      setNotice({ kind: "success", text: `Welcome back,!` });

      if (authTimeoutRef.current) {
        clearTimeout(authTimeoutRef.current);
      }
      authTimeoutRef.current = setTimeout(() => navigate("/", { replace: true }), 1000);
    } catch (error) {
      setNotice({ kind: "warning", text: (error as Error).message });
    }
  }, [email, password, navigate]);

  const socialAuth = useCallback((provider: SocialProvider) => {
    setNotice({ kind: "loading", text: `Connecting to ${provider}...` });

    if (authTimeoutRef.current) {
      clearTimeout(authTimeoutRef.current);
    }

    authTimeoutRef.current = setTimeout(() => {
      setNotice({ kind: "success", text: `Authenticated successfully with ${provider}!` });
    }, 1000);
  }, []);

  const forgotPassword = useCallback(async () => {
    if (!email) {
        setNotice({
            kind: "warning",
            text: "Enter your email first.",
        });
        return;
    }
    try {
        await ForgotPassword(email);
        setNotice({
            kind: "success",
            text: "Password reset instructions sent to your email.",
        });
        // setTimeout(() => {
        //     setNotice(null);
        // }, 5000);

    } catch (error) {
        setNotice({
            kind: "warning",
            text: "Something went wrong.",
        });
          navigate("/forgot-password", { state: { email } });
    }
  }, [email]);

  return {
    notice,
    showPassword,
    togglePassword,
    email,
    setEmail,
    password,
    setPassword,
    handleSubmit,
    socialAuth,
    forgotPassword,
  };
}

// 

