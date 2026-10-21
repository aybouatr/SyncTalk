// import Here_image from "../../hero-section.png";

// export default function LiveSyncRadar() {


//   return (
// <div className="relative flex items-center justify-center h-[520px] w-full max-w-xl mx-auto lg:ml-auto lg:mr-0">
//     <img className="bg-white max-w-full object-contain" src={Here_image} alt="Here"/>
//     </div>
//   );
// }

import Here_image from "../../../public/HeroSection.png";

export default function LiveSyncRadar() {
  return (
    <div className="relative flex items-center justify-center h-[520px] w-full max-w-xl mx-auto lg:ml-auto lg:mr-0 ml-900">
      <img
          className="max-w-full object-contain"
        // className="bg-transparent max-w-full object-contain"
        src={Here_image}
        alt="Here"
      />
    </div>
  );
}
//good One
// export default function LiveSyncRadar() {
//   return (
//     <div className="relative flex items-center justify-center h-[520px] w-full max-w-xl mx-auto">
//       {/* Background Soft Glow & Orbit Ring */}
//       <div className="absolute w-[420px] h-[420px] rounded-full border border-dashed border-indigo-200/60 animate-[spin_90s_linear_infinite]" />
//       <div className="absolute w-[320px] h-[320px] bg-indigo-50/50 rounded-full blur-3xl pointer-events-none" />

//       {/* SVG Connection Lines */}
//       <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
//         <line x1="28%" y1="28%" x2="50%" y2="50%" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
//         <line x1="72%" y1="72%" x2="50%" y2="50%" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
//       </svg>

//       {/* CENTRAL HUB: Dynamic Voice Waveform */}
//       <div className="relative z-20 bg-white shadow-2xl shadow-indigo-500/15 rounded-3xl p-5 flex flex-col items-center justify-center w-32 h-32 border border-indigo-100">
//         {/* Animated Sound Wave Indicator */}
//         <div className="relative bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl p-3 mb-2 shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-1 w-14 h-12">
//           <span className="w-1 bg-white rounded-full h-4 animate-[bounce_1s_infinite_100ms]"></span>
//           <span className="w-1 bg-white rounded-full h-7 animate-[bounce_1s_infinite_200ms]"></span>
//           <span className="w-1 bg-white rounded-full h-5 animate-[bounce_1s_infinite_300ms]"></span>
//           <span className="w-1 bg-white rounded-full h-8 animate-[bounce_1s_infinite_150ms]"></span>
//           <span className="w-1 bg-white rounded-full h-3 animate-[bounce_1s_infinite_250ms]"></span>

//           {/* Active Listening Status Indicator */}
//           <span className="absolute -top-1 -right-1 flex h-3 w-3">
//             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
//             <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
//           </span>
//         </div>

//         <span className="text-[10px] font-black tracking-wider text-slate-800">AI VOICE</span>
//         <span className="text-[9px] font-medium text-emerald-600">Analyzing Speech</span>
//       </div>

//       {/* TOP-LEFT CARD: Speaker 1 + Live AI Grammar Fix */}
//       <div className="absolute top-6 left-2 sm:left-4 z-30 bg-white shadow-xl shadow-slate-200/80 rounded-2xl p-4 w-64 border border-slate-100">
//         <div className="flex items-center gap-3 mb-2.5">
//           <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-indigo-500/30">
//             A
//           </div>
//           <div>
//             <div className="flex items-center gap-1.5">
//               <h4 className="text-xs font-bold text-slate-900">Alex M.</h4>
//               <span className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-indigo-100">B2 Learner</span>
//             </div>
//             <p className="text-[10px] text-slate-400">Speaking now...</p>
//           </div>
//         </div>

//         {/* Live Correction Bubble */}
//         <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
//           <div className="flex items-center justify-between text-[10px] mb-1">
//             <span className="font-bold text-indigo-600">Grammar Fix</span>
//             <span className="text-emerald-600 font-semibold">Instantly</span>
//           </div>
//           <p className="text-xs text-slate-700 font-medium">
//             &quot;I <span className="text-rose-500 line-through">didn&apos;t saw</span> <span className="text-emerald-600 font-bold underline">didn&apos;t see</span> him.&quot;
//           </p>
//         </div>
//       </div>

//       {/* BOTTOM-RIGHT CARD: Speaker 2 + Real-Time Fluency & Pronunciation */}
//       <div className="absolute bottom-6 right-2 sm:right-4 z-30 bg-white shadow-xl shadow-slate-200/80 rounded-2xl p-4 w-64 border border-slate-100">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center gap-2.5">
//             <div className="w-9 h-9 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-violet-500/30">
//               S
//             </div>
//             <div>
//               <h4 className="text-xs font-bold text-slate-900">Sarah K.</h4>
//               <p className="text-[10px] text-emerald-600 font-semibold">96% Pronunciation</p>
//             </div>
//           </div>
//           <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
//             Native Pace
//           </span>
//         </div>

//         {/* Real-Time Metrics */}
//         <div className="space-y-1.5">
//           <div className="flex justify-between text-[10px] text-slate-500 font-medium">
//             <span>Fluency Score</span>
//             <span className="text-slate-900 font-bold">96/100</span>
//           </div>
//           <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
//             <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full w-[96%] rounded-full" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function LiveSyncRadar() {
//   return (
//     <div className="relative flex items-center justify-center h-[520px] w-full max-w-xl mx-auto">
//       {/* Background Soft Glow & Orbit Ring */}
//       <div className="absolute w-[420px] h-[420px] rounded-full border border-dashed border-indigo-200/60 animate-[spin_90s_linear_infinite]" />
//       <div className="absolute w-[320px] h-[320px] bg-indigo-50/50 rounded-full blur-3xl pointer-events-none" />

//       {/* SVG Connection Lines */}
//       <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
//         <line x1="28%" y1="28%" x2="50%" y2="50%" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
//         <line x1="72%" y1="72%" x2="50%" y2="50%" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
//       </svg>

//       {/* CENTRAL HUB: Live AI Language Engine */}
//       <div className="relative z-20 bg-white shadow-2xl shadow-indigo-500/15 rounded-3xl p-5 flex flex-col items-center justify-center w-32 h-32 border border-indigo-100">
//         <div className="relative bg-gradient-to-tr from-indigo-600 to-violet-600 text-white p-3.5 rounded-2xl mb-1.5 shadow-lg shadow-indigo-500/30">
//           <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
//           </svg>
//           <span className="absolute -top-1 -right-1 flex h-3 w-3">
//             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
//             <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
//           </span>
//         </div>
//         <span className="text-[10px] font-black tracking-wider text-slate-800">AI FEEDBACK</span>
//         <span className="text-[9px] font-medium text-emerald-600">Active Listening</span>
//       </div>

//       {/* TOP-LEFT CARD: Speaker 1 + Live AI Grammar Fix */}
//       <div className="absolute top-6 left-2 sm:left-4 z-30 bg-white shadow-xl shadow-slate-200/80 rounded-2xl p-4 w-64 border border-slate-100">
//         <div className="flex items-center gap-3 mb-2.5">
//           <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-indigo-500/30">
//             A
//           </div>
//           <div>
//             <div className="flex items-center gap-1.5">
//               <h4 className="text-xs font-bold text-slate-900">Alex M.</h4>
//               <span className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-indigo-100">B2 Learner</span>
//             </div>
//             <p className="text-[10px] text-slate-400">Speaking now...</p>
//           </div>
//         </div>

//         {/* Live Correction Bubble */}
//         <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
//           <div className="flex items-center justify-between text-[10px] mb-1">
//             <span className="font-bold text-indigo-600">Grammar Fix</span>
//             <span className="text-emerald-600 font-semibold">Instantly</span>
//           </div>
//           <p className="text-xs text-slate-700 font-medium">
//             &quot;I <span className="text-rose-500 line-through">didn&apos;t saw</span> <span className="text-emerald-600 font-bold underline">didn&apos;t see</span> him.&quot;
//           </p>
//         </div>
//       </div>

//       {/* BOTTOM-RIGHT CARD: Speaker 2 + Real-Time Fluency & Pronunciation */}
//       <div className="absolute bottom-6 right-2 sm:right-4 z-30 bg-white shadow-xl shadow-slate-200/80 rounded-2xl p-4 w-64 border border-slate-100">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center gap-2.5">
//             <div className="w-9 h-9 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-violet-500/30">
//               S
//             </div>
//             <div>
//               <h4 className="text-xs font-bold text-slate-900">Sarah K.</h4>
//               <p className="text-[10px] text-emerald-600 font-semibold">96% Pronunciation</p>
//             </div>
//           </div>
//           <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
//             Native Pace
//           </span>
//         </div>

//         {/* Real-time metrics */}
//         <div className="space-y-1.5">
//           <div className="flex justify-between text-[10px] text-slate-500 font-medium">
//             <span>Fluency Score</span>
//             <span className="text-slate-900 font-bold">96/100</span>
//           </div>
//           <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
//             <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full w-[96%] rounded-full" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default function LiveSyncRadar() {
//   return (
//     <div className="relative flex items-center justify-center h-[520px] w-full max-w-xl mx-auto">
//       {/* Background Soft Glow & Orbit Ring */}
//       <div className="absolute w-[420px] h-[420px] rounded-full border border-dashed border-indigo-200/60 animate-[spin_90s_linear_infinite]" />
//       <div className="absolute w-[320px] h-[320px] bg-indigo-50/50 rounded-full blur-3xl pointer-events-none" />

//       {/* SVG Connection Lines */}
//       <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
//         <line x1="28%" y1="28%" x2="50%" y2="50%" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
//         <line x1="72%" y1="72%" x2="50%" y2="50%" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
//       </svg>

//       {/* CENTRAL HUB: Live AI Language Engine with Soundwave & AI Node Icon */}
//       <div className="relative z-20 bg-white shadow-2xl shadow-indigo-500/15 rounded-3xl p-5 flex flex-col items-center justify-center w-32 h-32 border border-indigo-100">
//         <div className="relative bg-gradient-to-tr from-indigo-600 to-violet-600 text-white p-3.5 rounded-2xl mb-1.5 shadow-lg shadow-indigo-500/30 flex items-center justify-center">
//           <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
//           </svg>
//           {/* Active Pulse Dot */}
//           <span className="absolute -top-1 -right-1 flex h-3 w-3">
//             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
//             <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
//           </span>
//         </div>
//         <span className="text-[10px] font-black tracking-wider text-slate-800">AI FEEDBACK</span>
//         <span className="text-[9px] font-medium text-emerald-600">Active Listening</span>
//       </div>

//       {/* TOP-LEFT CARD: Speaker 1 + Live AI Grammar Fix */}
//       <div className="absolute top-6 left-2 sm:left-4 z-30 bg-white shadow-xl shadow-slate-200/80 rounded-2xl p-4 w-64 border border-slate-100">
//         <div className="flex items-center gap-3 mb-2.5">
//           <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-indigo-500/30">
//             A
//           </div>
//           <div>
//             <div className="flex items-center gap-1.5">
//               <h4 className="text-xs font-bold text-slate-900">Alex M.</h4>
//               <span className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-indigo-100">B2 Learner</span>
//             </div>
//             <p className="text-[10px] text-slate-400">Speaking now...</p>
//           </div>
//         </div>

//         {/* Live Correction Bubble */}
//         <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
//           <div className="flex items-center justify-between text-[10px] mb-1">
//             <span className="font-bold text-indigo-600">Grammar Fix</span>
//             <span className="text-emerald-600 font-semibold">Instantly</span>
//           </div>
//           <p className="text-xs text-slate-700 font-medium">
//             &quot;I <span className="text-rose-500 line-through">didn&apos;t saw</span> <span className="text-emerald-600 font-bold underline">didn&apos;t see</span> him.&quot;
//           </p>
//         </div>
//       </div>

//       {/* BOTTOM-RIGHT CARD: Speaker 2 + Real-Time Fluency & Pronunciation */}
//       <div className="absolute bottom-6 right-2 sm:right-4 z-30 bg-white shadow-xl shadow-slate-200/80 rounded-2xl p-4 w-64 border border-slate-100">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center gap-2.5">
//             <div className="w-9 h-9 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-violet-500/30">
//               S
//             </div>
//             <div>
//               <h4 className="text-xs font-bold text-slate-900">Sarah K.</h4>
//               <p className="text-[10px] text-emerald-600 font-semibold">96% Pronunciation</p>
//             </div>
//           </div>
//           <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
//             Native Pace
//           </span>
//         </div>

//         {/* Real-time metrics */}
//         <div className="space-y-1.5">
//           <div className="flex justify-between text-[10px] text-slate-500 font-medium">
//             <span>Fluency Score</span>
//             <span className="text-slate-900 font-bold">96/100</span>
//           </div>
//           <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
//             <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full w-[96%] rounded-full" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
// export default function LiveSyncRadar() {
//   return (
//     <div className="relative flex items-center justify-center h-[500px] w-full">
//       {/* Concentric Radar Rings */}
//       <div className="absolute w-[400px] h-[400px] rounded-full border border-purple-200/60 flex items-center justify-center animate-pulse">
//         <div className="absolute w-[280px] h-[280px] rounded-full border border-purple-300/60 flex items-center justify-center">
//           <div className="absolute w-[160px] h-[160px] rounded-full border border-purple-400/40" />
//         </div>
//       </div>

//       {/* Central Hub */}
//       <div className="relative z-10 bg-white shadow-xl shadow-purple-500/10 rounded-2xl p-4 flex flex-col items-center justify-center w-24 h-24 border border-purple-100">
//         <div className="bg-indigo-600 text-white p-2.5 rounded-xl mb-1 shadow-md shadow-indigo-500/30">
//           <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V5l12 7-12 7z" />
//           </svg>
//         </div>
//         <span className="text-[10px] font-bold tracking-wider text-slate-800">LIVE SYNC</span>
//       </div>

//       {/* Floating Card Top-Left: Match */}
//       <div className="absolute top-12 left-4 sm:left-12 z-20 bg-white shadow-xl shadow-slate-200 rounded-2xl p-4 w-52 border border-slate-100">
//         <div className="flex items-start gap-3">
//           <div className="bg-emerald-100 text-emerald-600 p-2 rounded-xl">
//             ⚡
//           </div>
//           <div>
//             <h4 className="text-xs font-bold text-slate-900">Matched!</h4>
//             <p className="text-[11px] text-emerald-600 font-medium">98% Interest Match</p>
//           </div>
//         </div>
//         <div className="flex gap-1 mt-3">
//           <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-md">#AI</span>
//           <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-md">#Startup</span>
//         </div>
//       </div>

//       {/* Floating Card Bottom-Right: User Speaking */}
//       <div className="absolute bottom-12 right-4 sm:right-12 z-20 bg-white shadow-xl shadow-slate-200 rounded-2xl p-3.5 w-48 border border-slate-100">
//         <div className="flex items-center gap-3">
//           <div className="w-9 h-9 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-cyan-500/30">
//             A
//           </div>
//           <div>
//             <h4 className="text-xs font-bold text-slate-900">Alex M.</h4>
//             <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
//               <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></span>
//               Speaking now...
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }