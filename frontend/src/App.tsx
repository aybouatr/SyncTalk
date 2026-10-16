import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard/dashboard";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import CompleteProfile from "./pages/Register/CompleteProfile";
import SetYourProfile  from "./pages/Register/SetYourProfile";
import SetPhoneNumber from "./pages/Register/SetPhoneNumber";
import LanguageLevel  from "./pages/Register/LanguageLevel";
import Interesting from "./pages/Register/Interesting"


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/completeprofile" element={<CompleteProfile />} />
      <Route path="/setyourprofile" element={<SetYourProfile />} />
      <Route path="/setphonenumber" element={<SetPhoneNumber />} />
      <Route path="/languagelevel" element={<LanguageLevel />} />
      <Route path="/interesting" element={<Interesting/>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
