import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import CompleteProfile from "./pages/Register/CompleteProfile";
import SetYourProfile  from "./pages/Register/SetYourProfile";
import SetPhoneNumber from "./pages/Register/SetPhoneNumber";
import LanguageLevel  from "./pages/Register/LanguageLevel";
import Interesting from "./pages/Register/Interesting"
import Topics from "./pages/Register/Topics";
import RegisterProvider from "./context/RegisterProvider";
import LandingPage from "./pages/LandingPage/LandingPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      {/* All register steps share one RegisterContext */}
      <Route element={<RegisterProvider />}>
        <Route path="/register" element={<Register />} />
        <Route path="/completeprofile" element={<CompleteProfile />} />
        <Route path="/setyourprofile" element={<SetYourProfile />} />
        <Route path="/setphonenumber" element={<SetPhoneNumber />} />
        <Route path="/interesting" element={<Interesting/>} />
        <Route path="/topics" element={<Topics />} />
        <Route path="/languagelevel" element={<LanguageLevel />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
