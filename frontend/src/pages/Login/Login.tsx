// import { Eye, EyeOff, Zap } from "lucide-react";
// import { FcGoogle } from "react-icons/fc";
// import Navbar from "../../components/Navbar/LoginNavbar";
// import WeeklyActivityChart from "../../components/Register/WeeklyActivityChart";
// import AlertMessage from "../../components/Register/AlertMessage";
// import { useLoginActions } from "../../hooks/useLoginActions";
// import { useNavigate } from "react-router-dom";
// const labelClass = "block text-xs font-semibold text-slate-700 mb-1.5";
// const inputClass =
//   "w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600";

// // type LoginProps = {
// //   // Called when the user clicks "Sign Up" (e.g. navigate to your register page)
// //   onSignUp?: () => void;
// // };

// function Login() {
//   const {
//     notice,
//     showPassword,
//     togglePassword,
//     email,
//     setEmail,
//     password,
//     setPassword,
//     handleSubmit,
//     socialAuth,
//     forgotPassword,
//   } = useLoginActions();

//   const Nav = useNavigate();
//   return (
//     <div className="min-h-screen flex flex-col justify-between bg-white font-sans text-slate-900 selection:bg-indigo-600 selection:text-white">
//       <Navbar />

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
//               <AlertMessage notice={notice} />

//               {/* Sign In / Sign Up tabs (Sign Up goes to a separate page) */}
//               <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
//                 <button
//                   type="button"
//                   className="flex-1 py-2.5 text-xs font-bold rounded-xl bg-white text-slate-900 shadow-sm"
//                 >
//                   Sign In
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => Nav("/register")}
//                   className="flex-1 py-2.5 text-xs font-bold rounded-xl text-slate-500 hover:text-slate-900 transition-all"
//                 >
//                   Sign Up
//                 </button>
//               </div>

//               <div className="text-center mb-6">
//                 <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
//                   Welcome Back!
//                 </h2>
//                 <p className="text-xs text-slate-500 mt-1">Sign in to your account</p>
//               </div>

//               {/* social buttons */}
//               <div className="mb-6">
//                 <button
//                   type="button"
//                   onClick={() => socialAuth("Google")}
//                   className="flex items-center justify-center space-x-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition active:scale-95"
//                 >
//                   <FcGoogle size={16} />
//                   <span>Google</span>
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
//                     name="email"
//                     type="email"
//                     required
//                     autoComplete="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="cadet@synctalk.io"
//                     className={inputClass}
//                   />
//                 </div>

//                 <div>
//                   <label htmlFor="password" className={labelClass}>Password</label>
//                   <div className="relative">
//                     <input
//                       id="password"
//                       name="password"
//                       type={showPassword ? "text" : "password"}
//                       required
//                       autoComplete="current-password"
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       placeholder="••••••••••••"
//                       className={`${inputClass} !pr-10`}
//                     />
//                     <button
//                       type="button"
//                       onClick={togglePassword}
//                       aria-label={showPassword ? "Hide password" : "Show password"}
//                       className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
//                     >
//                       {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
//                     </button>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-between text-xs pt-1">
//                   <label className="flex items-center space-x-2 cursor-pointer select-none">
//                     <input
//                       type="checkbox"
//                       className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
//                     />
//                     <span className="text-slate-600 font-medium">Remember me</span>
//                   </label>
//                   <button
//                     type="button"
//                     onClick={forgotPassword}
//                     className="font-semibold text-indigo-600 hover:underline"
//                   >
//                     Forgot Password?
//                   </button>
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


// import { Eye, EyeOff, Zap } from "lucide-react";
// import Navbar from "../../components/Navbar/LoginNavbar";
// import WeeklyActivityChart from "../../components/Register/WeeklyActivityChart";
// import AlertMessage from "../../components/Register/AlertMessage";
// import GoogleAuthButton from "../../components/Auth/GoogleAuthButton";
// import { useLoginActions } from "../../hooks/useLoginActions";
// import { useNavigate } from "react-router-dom";

// const labelClass = "block text-xs font-semibold text-slate-700 mb-1.5";
// const inputClass =
//   "w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600";

// function Login() {
//   const {
//     notice,
//     showPassword,
//     togglePassword,
//     email,
//     setEmail,
//     password,
//     setPassword,
//     handleSubmit,
//     forgotPassword,
//   } = useLoginActions();

//   const Nav = useNavigate();
//   return (
//     <div className="min-h-screen flex flex-col justify-between bg-white font-sans text-slate-900 selection:bg-indigo-600 selection:text-white">
//       <Navbar />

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
//               <AlertMessage notice={notice} />

//               {/* Sign In / Sign Up tabs (Sign Up goes to a separate page) */}
//               <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
//                 <button
//                   type="button"
//                   className="flex-1 py-2.5 text-xs font-bold rounded-xl bg-white text-slate-900 shadow-sm"
//                 >
//                   Sign In
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => Nav("/register")}
//                   className="flex-1 py-2.5 text-xs font-bold rounded-xl text-slate-500 hover:text-slate-900 transition-all"
//                 >
//                   Sign Up
//                 </button>
//               </div>

//               <div className="text-center mb-6">
//                 <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
//                   Welcome Back!
//                 </h2>
//                 <p className="text-xs text-slate-500 mt-1">Sign in to your account</p>
//               </div>

//               {/* Google sign in */}
//               <div className="mb-6">
//                 <GoogleAuthButton mode="signin" />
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
//                     name="email"
//                     type="email"
//                     required
//                     autoComplete="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="cadet@synctalk.io"
//                     className={inputClass}
//                   />
//                 </div>

//                 <div>
//                   <label htmlFor="password" className={labelClass}>Password</label>
//                   <div className="relative">
//                     <input
//                       id="password"
//                       name="password"
//                       type={showPassword ? "text" : "password"}
//                       required
//                       autoComplete="current-password"
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       placeholder="••••••••••••"
//                       className={`${inputClass} !pr-10`}
//                     />
//                     <button
//                       type="button"
//                       onClick={togglePassword}
//                       aria-label={showPassword ? "Hide password" : "Show password"}
//                       className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
//                     >
//                       {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
//                     </button>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-between text-xs pt-1">
//                   <label className="flex items-center space-x-2 cursor-pointer select-none">
//                     <input
//                       type="checkbox"
//                       className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
//                     />
//                     <span className="text-slate-600 font-medium">Remember me</span>
//                   </label>
//                   <button
//                     type="button"
//                     onClick={forgotPassword}
//                     className="font-semibold text-indigo-600 hover:underline"
//                   >
//                     Forgot Password?
//                   </button>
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
import Navbar from "../../components/Navbar/LoginNavbar";
import WeeklyActivityChart from "../../components/Register/WeeklyActivityChart";
import AlertMessage from "../../components/Register/AlertMessage";
import GoogleLoginButton from "../../services/Googleloginbutton";
import { useLoginActions } from "../../hooks/useLoginActions";
import { useNavigate } from "react-router-dom";

const labelClass = "block text-xs font-semibold text-slate-700 mb-1.5";
const inputClass =
  "w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600";

function Login() {
  const {
    notice,
    showPassword,
    togglePassword,
    email,
    setEmail,
    password,
    setPassword,
    handleSubmit,
    forgotPassword,
  } = useLoginActions();

  const Nav = useNavigate();
  return (
    <div className="min-h-screen flex flex-col justify-between bg-white font-sans text-slate-900 selection:bg-indigo-600 selection:text-white">
      <Navbar />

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
                  onClick={() => Nav("/register")}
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

              {/* Google sign in */}
              <div className="mb-6">
                <GoogleLoginButton/>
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