import { useContext } from "react";
import { RegisterContext } from "../context/registerContext";

export function useRegisterData() {
  const context = useContext(RegisterContext);
  if (!context) throw new Error("useRegisterData must be used inside <RegisterProvider>");
  return context;
}
