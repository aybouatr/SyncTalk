import { useCallback, useMemo, useState } from "react";
import { Outlet } from "react-router-dom";
import type { RegisterData } from "../types/register";
import { EMPTY_REGISTER_DATA, RegisterContext } from "./registerContext";

// Layout route: every register step rendered inside <Outlet /> shares the same data.
// Nothing is sent to the server until the last step calls registerUser().
export default function RegisterProvider() {
  const [data, setData] = useState<RegisterData>(EMPTY_REGISTER_DATA);

  const updateData = useCallback((patch: Partial<RegisterData>) => {
    setData((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setData(EMPTY_REGISTER_DATA), []);

  const value = useMemo(() => ({ data, updateData, reset }), [data, updateData, reset]);

  return (
    <RegisterContext.Provider value={value}>
      <Outlet />
    </RegisterContext.Provider>
  );
}
