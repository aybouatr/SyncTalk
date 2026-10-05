// import { useState, type FormEvent } from "react";
// import { Eye, EyeOff } from "lucide-react";
// import { FcGoogle } from "react-icons/fc";
// import { FaFacebook } from "react-icons/fa";
// // import logo from "../assets/logo.png";

// function Login()
// {
//   const [showPassword, setShowPassword] = useState(false);

//   const inputType = showPassword ? "text" : "password";

//   function setShowPasswordHandler()
//   {
//     setShowPassword(!showPassword);
//   }

//   function handleSubmit(e: FormEvent<HTMLFormElement>)
//   {
//     e.preventDefault();
//   }

//   // function weeklyGraph()
//   // {
//   //   const reallyData = [72, 53, 38, 24];
//   //   return (
//   //     <div>
//   //       {reallyData.map((minute, index) => (
//   //         <p key={index}>
//   //           Day {index + 1}: {minute} minutes
//   //         </p>
//   //       ))}
//   //     </div>
//   //   );
//   // }

//   return (
//     <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans">
//       {/* navbar */}

//       <header className="bg-white shadow-md">
//         {/* container keeps the content centered on big screens */}
//         <div className="max-w-7xl mx-auto flex justify-between items-center p-4">
//           <div className="text-2xl font-bold">SyncTalk</div>

//           <nav className="hidden md:flex items-center space-x-8 text-xs text-slate-600">
//             <a href="#" className="hover:text-indigo-600">Explore</a>
//             <a href="#" className="hover:text-indigo-600">Audio Check</a>
//             <a href="#" className="hover:text-indigo-600">Leaderboard</a>
//             <a href="#" className="hover:text-indigo-600">FAQ</a>
//           </nav>
//           <button className="bg-indigo-600 px-4 py-2.5 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all transform active:scale-95 hover:bg-indigo-700">
//             Get Started
//           </button>
//         </div>
//       </header>

//       {/* main: stacked on mobile, side by side on large screens */}
//       <main className="flex-1 bg-gray-100 flex items-center">
//         {/* ONE container that holds BOTH the hero and the form */}
//         <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row justify-center items-center gap-12 p-6 md:p-12">
//         {/* hero */}
//         <div className="w-full md:w-1/2 max-w-lg">
//           <p className="inline-block px-3 py-1 bg-gray-300 rounded-2xl text-sm text-indigo-700 mb-4">
//             15-Min Structured Exchange
//           </p>
//           <div>
//             <p className="text-3xl font-bold">Practice Speaking with a</p>
//             <p className="text-3xl font-bold text-indigo-700">Native Speaker</p>
//           </div>
//           <p className="text-sm text-gray-600 mt-4">
//             Connect instantly with a fluent peer. Split your 15-minute session
//             equally to practice natural conversation, build vocabulary, and gain
//             fluency.
//           </p>

//         <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-lg shadow-indigo-600/10">
//       <div className="mb-2 flex items-center justify-between">
//         <p className="text-sm font-bold text-slate-900">Weekly Practice Activity</p>
//         <p className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
//           +10% vs last week
//         </p>
//       </div>

//       <svg viewBox="0 0 300 100" className="w-full" fill="none">
//         <defs>
//           <linearGradient id="practiceFill" x1="0" y1="0" x2="0" y2="1">
//             <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
//             <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
//           </linearGradient>
//         </defs>

//         {/* Area under the line */}
//         <path
//           d="M30 72 C60 58 90 53 125 53 S185 54 215 38 S260 25 290 24 L290 100 L30 100 Z"
//           fill="url(#practiceFill)"
//         />

//         {/* Main line */}
//         <path
//           d="M30 72 C60 58 90 53 125 53 S185 54 215 38 S260 25 290 24"
//           stroke="#4f46e5"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//         />

//         {/* Hollow dots */}
//         {[[30, 72], [125, 53], [215, 38]].map(([cx, cy]) => (
//           <circle key={cx} cx={cx} cy={cy} r="4.5" fill="#fff" stroke="#4f46e5" strokeWidth="2.5" />
//         ))}

//         {/* Last dot is solid */}
//         <circle cx="290" cy="24" r="4.5" fill="#4f46e5" />
//       </svg>

//       <div className="mt-1 flex justify-between border-t border-slate-100 pt-2 text-xs font-semibold text-slate-400">
//         <span>Mon</span>
//         <span>Wed</span>
//         <span>Fri</span>
//         <span>Sun</span>
//       </div>
//     </div>
//         </div>
//         {/* login form */}
//         <form className="bg-white rounded-2xl p-10 w-full md:w-1/2 max-w-lg shadow-lg">

//           <div className="flex bg-gray-300 p-1 rounded-xl text-sm font-bold mb-6">
//             <button className="flex-1 py-2 rounded-full hover:bg-white">
//               Sign In
//             </button>

//             <button className="flex-1 py-2 rounded-full hover:bg-white">
//               Sign Up
//             </button>
//           </div>

//           {/* <div className="flex justify-between bg-gray-300 py-3 px-0.4 rounded-xl text-sm font-bold">
//             <button className="hover:bg-white hover:py-2 hover:px-6 hover:rounded-full">Sign In</button>
//             <button className="hover:bg-white hover:py-2 hover:px-6 hover:rounded-full">Sign Up</button>
//           </div> */}

//           <div className="flex flex-col items-center mb-4">
//             <h1 className="font-bold text-1xl">Welcome Back!</h1>
//             <p className="text-gray-400 text-sm">Sign to your account</p>
//           </div>
//           {/* social buttons */}
//           <div className="grid grid-cols-2 gap-4 mb-6">
//             {/* Google */}
//             <button
//               type="button"
//               className="flex items-center justify-center gap-2 px-8 py-2 border border-slate-200 rounded-lg shadow-lg bg-white"
//             >
//               <FcGoogle className="text-lg" />
//               <span className="text-sm font-medium">Google</span>
//             </button>

//             {/* Facebook */}
//             <button
//               type="button"
//               className="flex items-center justify-center gap-2 px-8 py-2 border border-slate-200 rounded-lg shadow-lg bg-white"
//             >
//               <FaFacebook className="text-lg text-blue-500 transition-transform duration-200 hover:scale-110" />
//               <span className="text-sm font-medium">Facebook</span>
//             </button>
//           </div>

//           {/* 
//           <div className="grid grid-cols-2 gap-3 mb-6">
//             <button
//                 type="button"
//                 className="flex items-center justify-center border shadow-lg border-slate-200 rounded-lg px-8 py-2">
//                  <FcGoogle className="text-lg" />
//                  Google
//             </button>
//             <button
//               type="button"
//               className="flex items-center justify-center bg-white border border-slate-200 shadow-lg rounded-lg px-10 py-1">
//                 <FaFacebook  className="text-blue-500 text-lg transition-transform duration-200 hover:scale-110" />
//                 Facebook
//             </button>
//           </div> */}

//           {/* or divider */}
//           <div className="flex items-center mb-6">
//             <hr className="flex-grow border-t border-gray-300" />
//             <span className="mx-2 text-gray-400 text-sm font-medium">OR EMAIL</span>
//             <hr className="flex-grow border-t border-gray-300" />
//           </div>

//           {/* email */}
//           <p className="text-xs font-medium text-gray-500">EMAIL ADDRESS</p>
//           <div className="border border-gray-300 rounded-lg px-3 py-3 mb-4">
//             <input
//               type="email"
//               placeholder="Email"
//               className="w-full outline-none"
//             />
//           </div>

//           {/* password */}
//            <p className="text-xs font-medium text-gray-500">PASSWORD</p>
//           <div className="relative border border-gray-300 rounded-lg px-3 py-3">
//             <input
//               type={inputType}
//               placeholder="Password"
//               className="w-full pr-8 outline-none"
//             />
//             <button
//               type="button"
//               onClick={setShowPasswordHandler}
//               aria-label={showPassword ? "Hide password" : "Show password"}
//               className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
//             >
//               {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//             </button>
//           </div>

//           {/* remember me + forgot password */}
//           <div className="flex items-center justify-between mt-3 mb-6">
//             <div className="flex items-center text-gray-600">
//               <input type="checkbox" id="remember" className="mr-2" />
//               <label htmlFor="remember" className="text-sm">Remember me</label>
//             </div>
//             <a href="#" className="text-sm text-blue-500 hover:underline">
//               Forgot Password?
//             </a>
//           </div>

//           {/* login button */}
//           <button
//             type="submit"
//             className="w-full py-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/25 font-bold text-xs text-white transition-all transform active:scale-95 hover:bg-indigo-700"
//           >
//             Login
//           </button>

//           {/* sign up message */}
//           <p className="mt-6 text-center text-sm text-gray-600">
//             Don't have an account?{" "}
//             <a href="#" className="text-blue-500 hover:underline">Sign up</a>
//           </p>
//         </form>
//         </div>
//       </main>
//     </div>
//   );
// }

// export default Login;
// import { useState, type FormEvent } from "react";
// import { Eye, EyeOff, Zap, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
// import { FcGoogle } from "react-icons/fc";
// import { FaFacebook } from "react-icons/fa";
// import  Header from "../components/header/Header";
// import WeeklyActivityChart from "../components/header/WeeklyActivityChart";



// type LoginProps = {
//   // Called when the user clicks "Sign Up" (e.g. navigate to your register page)
//   onSignUp?: () => void;
// };



//   return (
//     <div className="min-h-screen flex flex-col justify-between bg-white font-sans text-slate-900 selection:bg-indigo-600 selection:text-white">
//       {/* navbar */}
//       <Header /> 
//       {/* main */}
//       <main className="flex-grow flex items-center justify-center px-6 pt-28 pb-16">
//         <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
//           {/* left column */}
//           <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
//             <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-bold text-indigo-700 shadow-sm">
//               <Zap size={12} className="fill-indigo-600 text-indigo-600" />
//               <span>15-Min Structured Exchange</span>
//             </div>

//             <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
//               Practice Speaking with a{" "}
//               <span className="text-indigo-600">Native Speaker</span>
//             </h1>

//             <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
//               Connect instantly with a fluent peer. Split your 15-minute session equally to
//               practice natural conversation, build vocabulary, and gain fluency.
//             </p>

//             {/* weekly activity graph */}
//             <div className="pt-2 max-w-md mx-auto lg:mx-0 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xl shadow-slate-100/80">
//               <div className="flex items-center justify-between mb-3 text-xs">
//                 <span className="font-bold text-slate-800">Weekly Practice Activity</span>
//                 <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
//                   +24% vs last week
//                 </span>
//               </div>

//               <div className="h-24 w-full relative pt-2">
               
//                 <WeeklyActivityChart />
//                 <div className="flex justify-between text-[10px] text-slate-400 font-semibold pt-2 border-t border-slate-100">
//                   <span>Mon</span>
//                   <span>Wed</span>
//                   <span>Fri</span>
//                   <span>Sun</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* right column: auth card */}
//           <div className="lg:col-span-6 flex justify-center">
//             <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-slate-200/60 relative">
//               {/* alert */}
//               {alert && (
//                 <div
//                   className={`mb-6 p-4 rounded-2xl text-xs flex items-center space-x-3 border shadow-sm ${alertStyles[alert.kind]}`}
//                 >
//                   {alert.kind === "loading" && <Loader2 size={14} className="animate-spin" />}
//                   {alert.kind === "success" && <CheckCircle2 size={14} />}
//                   {alert.kind === "warning" && <AlertTriangle size={14} />}
//                   <span className="font-medium">{alert.text}</span>
//                 </div>
//               )}

//               {/* Sign In / Sign Up buttons (Sign Up goes to a separate page) */}
//               <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
//                 <button
//                   type="button"
//                   className="flex-1 py-2.5 text-xs font-bold rounded-xl bg-white text-slate-900 shadow-sm"
//                 >
//                   Sign In
//                 </button>
//                 <button
//                   type="button"
//                   onClick={onSignUp}
//                   className="flex-1 py-2.5 text-xs font-bold rounded-xl text-slate-500 hover:text-slate-900 transition-all"
//                 >
//                   Sign Up
//                 </button>
//               </div>

//               <div className="text-center mb-6">
//                 <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
//                   Welcome Back!
//                 </h2>
//                 <p className="text-xs text-slate-500 mt-1">
//                   Sign in to your account
//                 </p>
//               </div>

//               {/* social buttons */}
//               <div className="grid grid-cols-2 gap-3 mb-6">
//                 <button
//                   type="button"
//                   onClick={() => socialAuth("Google")}
//                   className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition active:scale-95"
//                 >
//                   <FcGoogle size={16} />
//                   <span>Google</span>
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => socialAuth("Facebook")}
//                   className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition active:scale-95"
//                 >
//                   <FaFacebook size={16} color="#1877F2" />
//                   <span>Facebook</span>
//                 </button>
//               </div>

//               {/* divider */}
//               <div className="relative my-6">
//                 <div className="absolute inset-0 flex items-center">
//                   <div className="w-full border-t border-slate-200" />
//                 </div>
//                 <div className="relative flex justify-center text-[10px] uppercase">
//                   <span className="bg-white px-3 text-slate-400 font-bold tracking-wider">or email</span>
//                 </div>
//               </div>

//               {/* form */}
//               <form onSubmit={handleSubmit} className="space-y-4">
//                 <div>
//                   <label htmlFor="email" className={labelClass}>Email Address</label>
//                   <input
//                     id="email"
//                     type="email"
//                     required
//                     placeholder="cadet@synctalk.io"
//                     className={inputClass}
//                   />
//                 </div>

//                 <div>
//                   <label htmlFor="password" className={labelClass}>Password</label>
//                   <div className="relative">
//                     <input
//                       id="password"
//                       type={showPassword ? "text" : "password"}
//                       required
//                       placeholder="••••••••••••"
//                       className={`${inputClass} !pr-10`}
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowPassword(!showPassword)}
//                       aria-label={showPassword ? "Hide password" : "Show password"}
//                       className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
//                     >
//                       {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
//                     </button>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-between text-xs pt-1">
//                     <label className="flex items-center space-x-2 cursor-pointer select-none">
//                       <input
//                         type="checkbox"
//                         className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
//                       />
//                       <span className="text-slate-600 font-medium">Remember me</span>
//                     </label>
//                     <a
//                       href="#"
//                       onClick={(e) => {
//                         e.preventDefault();
//                         setAlert({ kind: "warning", text: "Password reset instructions sent to your email." });
//                       }}
//                       className="font-semibold text-indigo-600 hover:underline"
//                     >
//                       Forgot Password?
//                     </a>
//                 </div>

//                 <button
//                   type="submit"
//                   className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all text-xs tracking-wide transform active:scale-95"
//                 >
//                   Login
//                 </button>
//               </form>

//             </div>
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// }

// export default Login;

import { Eye, EyeOff, Zap } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import Header from "../../components/Navbar/Navbar";
import WeeklyActivityChart from "../../components/WeeklyActivityChart";
import AlertMessage from "../../components/AlertMessage";
import { useLoginActions } from "../../hooks/useLoginActions";

const labelClass = "block text-xs font-semibold text-slate-700 mb-1.5";
const inputClass =
  "w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600";

type LoginProps = {
  // Called when the user clicks "Sign Up" (e.g. navigate to your register page)
  onSignUp?: () => void;
};

function Login({ onSignUp }: LoginProps) {
  const {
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
  } = useLoginActions();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white font-sans text-slate-900 selection:bg-indigo-600 selection:text-white">
      <Header />

      <main className="flex-grow flex items-center justify-center px-6 pt-28 pb-16">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* left column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-bold text-indigo-700 shadow-sm">
              <Zap size={12} className="fill-indigo-600 text-indigo-600" />
              <span>15-Min Structured Exchange</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Practice Speaking with a{" "}
              <span className="text-indigo-600">Native Speaker</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
              Connect instantly with a fluent peer. Split your 15-minute session equally to
              practice natural conversation, build vocabulary, and gain fluency.
            </p>

            {/* weekly activity graph */}
            <div className="pt-2 max-w-md mx-auto lg:mx-0 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xl shadow-slate-100/80">
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-slate-800">Weekly Practice Activity</span>
                <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                  +24% vs last week
                </span>
              </div>

              <div className="h-24 w-full relative pt-2">
                <WeeklyActivityChart />
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold pt-2 border-t border-slate-100">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>
          </div>

          {/* right column: auth card */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-slate-200/60 relative">
              <AlertMessage notice={notice} />

              {/* Sign In / Sign Up tabs (Sign Up goes to a separate page) */}
              <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
                <button
                  type="button"
                  className="flex-1 py-2.5 text-xs font-bold rounded-xl bg-white text-slate-900 shadow-sm"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={onSignUp}
                  className="flex-1 py-2.5 text-xs font-bold rounded-xl text-slate-500 hover:text-slate-900 transition-all"
                >
                  Sign Up
                </button>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  Welcome Back!
                </h2>
                <p className="text-xs text-slate-500 mt-1">Sign in to your account</p>
              </div>

              {/* social buttons */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => socialAuth("Google")}
                  className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition active:scale-95"
                >
                  <FcGoogle size={16} />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => socialAuth("Facebook")}
                  className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition active:scale-95"
                >
                  <FaFacebook size={16} color="#1877F2" />
                  <span>Facebook</span>
                </button>
              </div>

              {/* divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-white px-3 text-slate-400 font-bold tracking-wider">or email</span>
                </div>
              </div>

              {/* form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className={labelClass}>Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cadet@synctalk.io"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="password" className={labelClass}>Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className={`${inputClass} !pr-10`}
                    />
                    <button
                      type="button"
                      onClick={togglePassword}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center space-x-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                    />
                    <span className="text-slate-600 font-medium">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={forgotPassword}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all text-xs tracking-wide transform active:scale-95"
                >
                  Login
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;