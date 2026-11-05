// import "@fontsource/poppins/400.css";
// import "@fontsource/poppins/500.css";
// import "@fontsource/poppins/600.css";
// import "@fontsource/poppins/700.css";
// import "@fontsource/poppins/900.css";
// import { StrictMode } from "react";
// import { createRoot } from "react-dom/client";
// import { BrowserRouter } from "react-router-dom";
// import { GoogleOAuthProvider } from "@react-oauth/google";
// import App from "./App";
// import "./index.css";

// const googleClientId =
//   import.meta.env.VITE_GOOGLE_CLIENT_ID ??
//   "37833377307-h0qctrib9g9v4n8gave7u1dlpokukait.apps.googleusercontent.com";

// async function enableMocking() {
//   if (!import.meta.env.DEV) return;

//   const { worker } = await import("./mocks/browser");
//   try {
//     await worker.start({ onUnhandledFrame: "bypass" });
//   } catch (error) {
//     console.error("Unable to start the development mock service worker.", error);
//   }
// }

// enableMocking().then(() => {
//   createRoot(document.getElementById("root")!).render(
//     <StrictMode>
//       <BrowserRouter>
//         {googleClientId ? (
//           <GoogleOAuthProvider clientId={googleClientId}>
//             <App />
//           </GoogleOAuthProvider>
//         ) : (
//           <App />
//         )}
//       </BrowserRouter>
//     </StrictMode>
//   );
// });


import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/900.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App";
import AuthProvider from "./context/AuthProvider";
import "./index.css";

const googleClientId =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ??
  "37833377307-h0qctrib9g9v4n8gave7u1dlpokukait.apps.googleusercontent.com";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <GoogleOAuthProvider clientId={googleClientId}>
          <App />
        </GoogleOAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);