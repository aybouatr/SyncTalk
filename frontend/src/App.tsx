import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useSyncExternalStore } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import CompleteProfile from "./pages/Register/CompleteProfile";
import SetYourProfile from "./pages/Register/SetYourProfile";
import SetPhoneNumber from "./pages/Register/SetPhoneNumber";
import LanguageLevel from "./pages/Register/LanguageLevel";
import Interesting from "./pages/Register/Interesting";
import Topics from "./pages/Register/Topics";
import RegisterProvider from "./context/RegisterProvider";
import LandingPage from "./pages/LandingPage/LandingPage";
import Home from "./pages/Home";
import RecentPartners from "./pages/recent-partners";
import Progress from "./pages/Progress";
import Sessions from "./pages/scheduled-sessions";
import { getAccessToken, subscribeAuth } from "./services/authStorage";
import Profile from "./pages/profile/profile";
import Explore from "./pages/LandingPage/Explore";
import { PrivacyPolicy, TermsOfService } from "./pages/PrivacyPolicy/PrivacyPolicy";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import Navbar from "./components/Navbar";
import LoginNavbar from "./components/Navbar/LoginNavbar";
import { connectToPresenceServer } from "./services/presenceSocket";
import { GoogleCallback, GoogleRedirectCatcher } from "./services/Googleloginbutton";

export const queryClient = new QueryClient();

export default function App() {
  const accessToken = useSyncExternalStore(subscribeAuth, getAccessToken);

  useEffect(() => {
    if (accessToken) {
      const initPresence = async () => {
        try {
          await connectToPresenceServer();
        } catch (error) {
        }
      };

      initPresence();
    }
  }, [accessToken]);

  if (!accessToken) {
    return (
      <QueryClientProvider client={queryClient}>
        {/* Forwards "/#id_token=..." to /auth/google/callback */}
        <GoogleRedirectCatcher />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route element={<RegisterProvider />}>
            {/* Must be inside RegisterProvider: GoogleCallback uses useRegisterData() */}
            <Route path="/auth/google/callback" element={<GoogleCallback />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/completeprofile" element={<CompleteProfile />} />
            <Route path="/setyourprofile" element={<SetYourProfile />} />
            <Route path="/setphonenumber" element={<SetPhoneNumber />} />
            <Route path="/interesting" element={<Interesting />} />
            <Route path="/topics" element={<Topics />} />
            <Route path="/languagelevel" element={<LanguageLevel />} />
            <Route
              path="/explore"
              element={
                <>
                  <LoginNavbar />
                  <Explore />
                </>
              }
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/partners" element={<RecentPartners />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </QueryClientProvider>
  );
}