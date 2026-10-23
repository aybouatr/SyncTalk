// type Member = {
//   name: string;
//   role: string;
//   bio: string;
//   image?: string; // optional: "/team/yassine.jpg"
//   github: string;
//   linkedin: string;
// };

// const team: Member[] = [
//   {
//     name: "Yassine El Hadi",
//     role: "Frontend Developer",
//     bio: "Builds the beautiful and responsive user interface, turning ideas into smooth and intuitive experiences.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     name: "Imad Bennani",
//     role: "Backend Developer",
//     bio: "Develops the core logic, APIs and database systems that keep SyncTalk running.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     name: "Adam El Khir",
//     role: "DevOps Engineer",
//     bio: "Manages the infrastructure, deployment and CI/CD pipelines to ensure a stable and scalable platform.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     name: "Mohamed El Amine",
//     role: "AI & Data Engineer",
//     bio: "Builds the AI feedback system and works on data processing to make learning smarter.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     name: "Oussama Zahir",
//     role: "Full Stack Developer",
//     bio: "Connects the frontend and backend, works on features and ensures everything works together.",
//     github: "#",
//     linkedin: "#",
//   },
// ];

// const initials = (name: string) =>
//   name
//     .split(" ")
//     .map((w) => w[0])
//     .slice(0, 2)
//     .join("");

// function GithubIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
//     </svg>
//   );
// }

// function LinkedinIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
//     </svg>
//   );
// }

// export default function Team() {
//   return (
//     <section id="team" className="scroll-mt-20 bg-neutral-950 px-4 py-20">
//       <div className="mx-auto max-w-5xl">
//         <div className="text-center">
//           <span className="inline-block rounded-full border border-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-widest text-orange-500">
//             Our Team
//           </span>
//           <h2 className="mt-5 text-3xl font-extrabold uppercase tracking-tight text-orange-50 sm:text-5xl">
//             Meet the minds behind SyncTalk
//           </h2>
//           <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
//             Five developers. One mission. Making language learning more human.
//           </p>
//         </div>

//         <ul className="mt-14 flex flex-wrap justify-center gap-6">
//           {team.map((m) => (
//             <li
//               key={m.name}
//               className="group w-full rounded-2xl border border-white/10 bg-white/5 p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-orange-500/60 sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
//             >
//               {m.image ? (
//                 <img
//                   src={m.image}
//                   alt={m.name}
//                   loading="lazy"
//                   className="h-20 w-20 rounded-full border-2 border-orange-500 object-cover"
//                 />
//               ) : (
//                 <span
//                   aria-hidden="true"
//                   className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-orange-500 bg-gradient-to-br from-orange-500/30 to-orange-900/30 text-2xl font-bold text-orange-100"
//                 >
//                   {initials(m.name)}
//                 </span>
//               )}

//               <h3 className="mt-5 text-lg font-extrabold uppercase text-orange-50">
//                 {m.name}
//               </h3>
//               <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-orange-400">
//                 {m.role}
//               </p>
//               <p className="mt-3 text-sm leading-relaxed text-slate-400">{m.bio}</p>

//               <div className="mt-5 flex gap-4 text-slate-500">
//                 <a
//                   href={m.github}
//                   aria-label={`${m.name} on GitHub`}
//                   className="transition hover:text-orange-400"
//                 >
//                   <GithubIcon />
//                 </a>
//                 <a
//                   href={m.linkedin}
//                   aria-label={`${m.name} on LinkedIn`}
//                   className="transition hover:text-orange-400"
//                 >
//                   <LinkedinIcon />
//                 </a>
//               </div>
//             </li>
//           ))}
//         </ul>
//       </div>
//     </section>
//   );
// }

// import { useEffect, useRef, useState } from "react";

// type Member = {
//   tag: string;
//   name: string;
//   role: string;
//   bio: string;
//   image?: string;
//   github: string;
//   linkedin: string;
// };

// const team: Member[] = [
//   {
//     tag: "Frontend",
//     name: "Yassine El Hadi",
//     role: "Frontend Developer",
//     bio: "Builds the beautiful and responsive user interface, turning ideas into smooth and intuitive experiences.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "Backend",
//     name: "Imad Bennani",
//     role: "Backend Developer",
//     bio: "Develops the core logic, APIs and database systems that keep SyncTalk running.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "DevOps",
//     name: "Adam El Khir",
//     role: "DevOps Engineer",
//     bio: "Manages the infrastructure, deployment and CI/CD pipelines to ensure a stable and scalable platform.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "AI & Data",
//     name: "Mohamed El Amine",
//     role: "AI & Data Engineer",
//     bio: "Builds the AI feedback system and works on data processing to make learning smarter.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "Full Stack",
//     name: "Oussama Zahir",
//     role: "Full Stack Developer",
//     bio: "Connects the frontend and backend, works on features and ensures everything works together.",
//     github: "#",
//     linkedin: "#",
//   },
// ];

// const initials = (name: string) =>
//   name
//     .split(" ")
//     .map((w) => w[0])
//     .slice(0, 2)
//     .join("");

// function GithubIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
//     </svg>
//   );
// }

// function LinkedinIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
//     </svg>
//   );
// }

// export default function Team() {
//   const listRef = useRef<HTMLOListElement>(null);
//   const [progress, setProgress] = useState(0);

//   // The orange part of the line grows while the user scrolls
//   useEffect(() => {
//     const onScroll = () => {
//       const el = listRef.current;
//       if (!el) return;
//       const rect = el.getBoundingClientRect();
//       const p = (window.innerHeight * 0.6 - rect.top) / rect.height;
//       setProgress(Math.min(1, Math.max(0, p)));
//     };
//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     window.addEventListener("resize", onScroll);
//     return () => {
//       window.removeEventListener("scroll", onScroll);
//       window.removeEventListener("resize", onScroll);
//     };
//   }, []);

//   return (
//     <section
//       id="team"
//       className="scroll-mt-20 bg-[#070d0d] px-4 py-24 font-['Poppins',sans-serif]"
//     >
//       <div className="mx-auto max-w-5xl">
//         <div className="text-center">
//           <span className="inline-block rounded-full border border-orange-500/60 bg-orange-500/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-orange-500">
//             Our Team
//           </span>
//           <h2 className="mt-5 text-3xl font-black uppercase tracking-tight text-[#f5f0d8] sm:text-5xl">
//             Meet the minds behind SyncTalk
//           </h2>
//           <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
//             Five developers. One mission. Making language learning more human.
//           </p>
//         </div>

//         <ol ref={listRef} className="relative mt-20 space-y-20 md:space-y-28">
//           {/* the timeline line */}
//           <div
//             aria-hidden="true"
//             className="absolute inset-y-0 left-4 w-px -translate-x-1/2 bg-white/10 md:left-1/2"
//           >
//             <div
//               className="w-full bg-orange-500 transition-[height] duration-150"
//               style={{ height: `${progress * 100}%` }}
//             />
//           </div>

//           {team.map((m, i) => {
//             const titleLeft = i % 2 === 0;

//             return (
//               <li
//                 key={m.name}
//                 className="relative grid gap-8 pl-12 md:grid-cols-2 md:gap-x-28 md:pl-0"
//               >
//                 {/* node on the line */}
//                 <span
//                   aria-hidden="true"
//                   className="absolute left-4 top-1.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-orange-500 bg-[#070d0d] md:left-1/2"
//                 />

//                 {/* title side */}
//                 <div
//                   className={
//                     titleLeft
//                       ? "md:order-1 md:text-right"
//                       : "md:order-2 md:text-left"
//                   }
//                 >
//                   <span className="inline-block rounded-full border border-orange-500/50 bg-orange-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-500">
//                     {m.tag}
//                   </span>
//                   <h3 className="mt-5 text-3xl font-black uppercase leading-[1.05] tracking-tight text-[#f5f0d8] sm:text-4xl">
//                     {m.name}
//                   </h3>
//                   <p className="mt-4 text-lg text-slate-400">{m.role}</p>
//                 </div>

//                 {/* details side */}
//                 <div
//                   className={
//                     titleLeft
//                       ? "md:order-2 md:text-left"
//                       : "md:order-1 md:text-right"
//                   }
//                 >
//                   <div
//                     className={`flex items-center gap-4 ${
//                       titleLeft ? "" : "md:flex-row-reverse"
//                     }`}
//                   >
//                     <span className="text-7xl font-black leading-none text-white/[0.06] sm:text-8xl">
//                       {String(i + 1).padStart(2, "0")}
//                     </span>
//                     {m.image ? (
//                       <img
//                         src={m.image}
//                         alt={m.name}
//                         loading="lazy"
//                         className="h-14 w-14 rounded-full border-2 border-orange-500 object-cover"
//                       />
//                     ) : (
//                       <span
//                         aria-hidden="true"
//                         className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-orange-500 bg-orange-500/10 text-base font-bold text-orange-100"
//                       >
//                         {initials(m.name)}
//                       </span>
//                     )}
//                   </div>

//                   <div
//                     className={`mt-8 space-y-6 border-l border-white/10 pl-6 ${
//                       titleLeft
//                         ? ""
//                         : "md:border-l-0 md:border-r md:pl-0 md:pr-6"
//                     }`}
//                   >
//                     <div>
//                       <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
//                         About
//                       </p>
//                       <p className="mt-2 text-[15px] leading-relaxed text-slate-200">
//                         {m.bio}
//                       </p>
//                     </div>

//                     <div>
//                       <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
//                         Connect
//                       </p>
//                       <div
//                         className={`mt-2 flex gap-4 text-slate-400 ${
//                           titleLeft ? "" : "md:justify-end"
//                         }`}
//                       >
//                         <a
//                           href={m.github}
//                           aria-label={`${m.name} on GitHub`}
//                           className="transition hover:text-orange-400"
//                         >
//                           <GithubIcon />
//                         </a>
//                         <a
//                           href={m.linkedin}
//                           aria-label={`${m.name} on LinkedIn`}
//                           className="transition hover:text-orange-400"
//                         >
//                           <LinkedinIcon />
//                         </a>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </li>
//             );
//           })}
//         </ol>
//       </div>
//     </section>
//   );
// }

// import { useEffect, useRef, useState } from "react";

// type Member = {
//   tag: string;
//   name: string;
//   role: string;
//   bio: string;
//   image?: string; // optional: "/team/yassine.jpg"
//   github: string;
//   linkedin: string;
// };

// const team: Member[] = [
//   {
//     tag: "Frontend",
//     name: "Yassine El Hadi",
//     role: "Frontend Developer",
//     bio: "Builds the beautiful and responsive user interface, turning ideas into smooth and intuitive experiences.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "Backend",
//     name: "Imad Bennani",
//     role: "Backend Developer",
//     bio: "Develops the core logic, APIs and database systems that keep SyncTalk running.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "DevOps",
//     name: "Adam El Khir",
//     role: "DevOps Engineer",
//     bio: "Manages the infrastructure, deployment and CI/CD pipelines to ensure a stable and scalable platform.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "AI & Data",
//     name: "Mohamed El Amine",
//     role: "AI & Data Engineer",
//     bio: "Builds the AI feedback system and works on data processing to make learning smarter.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "Full Stack",
//     name: "Oussama Zahir",
//     role: "Full Stack Developer",
//     bio: "Connects the frontend and backend, works on features and ensures everything works together.",
//     github: "#",
//     linkedin: "#",
//   },
// ];

// const initials = (name: string) =>
//   name
//     .split(" ")
//     .map((w) => w[0])
//     .slice(0, 2)
//     .join("");

// function GithubIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
//     </svg>
//   );
// }

// function LinkedinIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
//     </svg>
//   );
// }

// function Avatar({ member, size }: { member: Member; size: string }) {
//   return member.image ? (
//     <img
//       src={member.image}
//       alt={member.name}
//       loading="lazy"
//       className={`${size} shrink-0 rounded-full border-2 border-[#e8643c] object-cover`}
//     />
//   ) : (
//     <span
//       aria-hidden="true"
//       className={`${size} flex shrink-0 items-center justify-center rounded-full border-2 border-[#e8643c] bg-[#e8643c]/10 font-bold text-orange-100`}
//     >
//       {initials(member.name)}
//     </span>
//   );
// }

// export default function Team() {
//   const listRef = useRef<HTMLOListElement>(null);
//   const [progress, setProgress] = useState(0);

//   // The orange part of the line grows while the user scrolls
//   useEffect(() => {
//     const onScroll = () => {
//       const el = listRef.current;
//       if (!el) return;
//       const rect = el.getBoundingClientRect();
//       const p = (window.innerHeight * 0.6 - rect.top) / rect.height;
//       setProgress(Math.min(1, Math.max(0, p)));
//     };
//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     window.addEventListener("resize", onScroll);
//     return () => {
//       window.removeEventListener("scroll", onScroll);
//       window.removeEventListener("resize", onScroll);
//     };
//   }, []);

//   return (
//     <section
//       id="team"
//       className="scroll-mt-20 bg-[#070d0d] px-4 py-24 font-['Poppins',sans-serif]"
//     >
//       <div className="mx-auto max-w-5xl">
//         <div className="text-center">
//           <span className="inline-block rounded-full border border-[#e8643c]/40 bg-[#e8643c]/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#e8643c]">
//             Our Team
//           </span>
//           <h2 className="mt-5 text-3xl font-black uppercase leading-[1.05] tracking-[-0.03em] text-[#f5f0d8] sm:text-6xl">
//             Meet the minds behind SyncTalk
//           </h2>
//           <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
//             Five developers. One mission. Making language learning more human.
//           </p>
//         </div>

//         <ol ref={listRef} className="relative mt-16 space-y-8 md:space-y-6">
//           {/* timeline line */}
//           <div
//             aria-hidden="true"
//             className="absolute inset-y-0 left-4 w-px -translate-x-1/2 bg-white/10 md:left-1/2"
//           >
//             <div
//               className="w-full bg-[#e8643c] transition-[height] duration-150"
//               style={{ height: `${progress * 100}%` }}
//             />
//           </div>

//           {team.map((m, i) => {
//             const cardLeft = i % 2 === 0;

//             return (
//               <li
//                 key={m.name}
//                 className="relative grid items-center gap-6 pl-12 md:grid-cols-2 md:gap-x-24 md:pl-0"
//               >
//                 {/* node on the line */}
//                 <span
//                   aria-hidden="true"
//                   className="absolute left-4 top-8 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#e8643c] bg-[#070d0d] md:left-1/2 md:top-1/2 md:-translate-y-1/2"
//                 />

//                 {/* card: everything about the person */}
//                 <div
//                   className={`rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left transition duration-200 hover:border-[#e8643c]/50 hover:bg-white/[0.05] sm:p-8 ${
//                     cardLeft ? "md:order-1" : "md:order-2"
//                   }`}
//                 >
//                   <div className="flex items-center gap-4">
//                     <span className="md:hidden">
//                       <Avatar member={m} size="h-12 w-12 text-sm" />
//                     </span>
//                     <span className="inline-block rounded-full border border-[#e8643c]/40 bg-[#e8643c]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#e8643c]">
//                       {m.tag}
//                     </span>
//                   </div>

//                   <h3 className="mt-5 text-2xl font-black uppercase leading-[1.05] tracking-[-0.03em] text-[#f5f0d8] sm:text-4xl">
//                     {m.name}
//                   </h3>
//                   <p className="mt-2 text-base font-normal tracking-wide text-slate-400">
//                     {m.role}
//                   </p>

//                   <p className="mt-4 text-[15px] font-normal leading-relaxed text-slate-200">
//                     {m.bio}
//                   </p>

//                   <div className="mt-5 flex gap-4 border-t border-white/10 pt-5 text-slate-400">
//                     <a
//                       href={m.github}
//                       aria-label={`${m.name} on GitHub`}
//                       className="transition hover:text-[#e8643c]"
//                     >
//                       <GithubIcon />
//                     </a>
//                     <a
//                       href={m.linkedin}
//                       aria-label={`${m.name} on LinkedIn`}
//                       className="transition hover:text-[#e8643c]"
//                     >
//                       <LinkedinIcon />
//                     </a>
//                   </div>
//                 </div>

//                 {/* opposite side: big number + photo (desktop only) */}
//                 <div
//                   className={`hidden items-center gap-5 md:flex ${
//                     cardLeft ? "md:order-2" : "md:order-1 flex-row-reverse"
//                   }`}
//                 >
//                   <span className="text-8xl font-black leading-none tracking-[-0.04em] text-white/[0.07] lg:text-9xl">
//                     {String(i + 1).padStart(2, "0")}
//                   </span>
//                   <Avatar member={m} size="h-20 w-20 text-xl" />
//                 </div>
//               </li>
//             );
//           })}
//         </ol>
//       </div>
//     </section>
//   );
// }

// type Member = {
//   tag: string;
//   name: string;
//   role: string;
//   bio: string;
//   image?: string; // optional: "/team/yassine.jpg"
//   github: string;
//   linkedin: string;
//   glow: string; // full Tailwind classes, so Tailwind can find them
// };

// const team: Member[] = [
//   {
//     tag: "Frontend",
//     name: "Yassine El Hadi",
//     role: "Frontend Developer",
//     bio: "Builds the beautiful and responsive user interface, turning ideas into smooth and intuitive experiences.",
//     github: "#",
//     linkedin: "#",
//     glow: "from-orange-500/40 via-orange-700/20 to-transparent",
//   },
//   {
//     tag: "Backend",
//     name: "Imad Bennani",
//     role: "Backend Developer",
//     bio: "Develops the core logic, APIs and database systems that keep SyncTalk running.",
//     github: "#",
//     linkedin: "#",
//     glow: "from-sky-500/40 via-sky-700/20 to-transparent",
//   },
//   {
//     tag: "DevOps",
//     name: "Adam El Khir",
//     role: "DevOps Engineer",
//     bio: "Manages the infrastructure, deployment and CI/CD pipelines to ensure a stable and scalable platform.",
//     github: "#",
//     linkedin: "#",
//     glow: "from-emerald-500/40 via-emerald-700/20 to-transparent",
//   },
//   {
//     tag: "AI & Data",
//     name: "Mohamed El Amine",
//     role: "AI & Data Engineer",
//     bio: "Builds the AI feedback system and works on data processing to make learning smarter.",
//     github: "#",
//     linkedin: "#",
//     glow: "from-violet-500/40 via-violet-700/20 to-transparent",
//   },
//   {
//     tag: "Full Stack",
//     name: "Oussama Zahir",
//     role: "Full Stack Developer",
//     bio: "Connects the frontend and backend, works on features and ensures everything works together.",
//     github: "#",
//     linkedin: "#",
//     glow: "from-pink-500/40 via-pink-700/20 to-transparent",
//   },
// ];

// const initials = (name: string) =>
//   name
//     .split(" ")
//     .map((w) => w[0])
//     .slice(0, 2)
//     .join("");

// function GithubIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
//     </svg>
//   );
// }

// function LinkedinIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
//     </svg>
//   );
// }

// export default function Team() {
//   return (
//     <section
//       id="team"
//       className="relative scroll-mt-20 overflow-hidden bg-[#070d0d] px-4 py-24 font-['Poppins',sans-serif]"
//     >
//       {/* soft background glow */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute left-1/2 top-0 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-[#e8643c]/15 blur-3xl"
//       />

//       <div className="relative mx-auto max-w-6xl">
//         <div className="text-center">
//           <span className="inline-block rounded-full border border-[#e8643c]/40 bg-[#e8643c]/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#e8643c]">
//             Our Team
//           </span>
//           <h2 className="mt-5 text-3xl font-black uppercase leading-[1.05] tracking-[-0.03em] text-[#f5f0d8] sm:text-6xl">
//             Meet the minds
//             <br />
//             behind SyncTalk
//           </h2>
//           <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
//             Five developers. One mission. Making language learning more human.
//           </p>
//         </div>

//         <ul className="mt-16 flex flex-wrap justify-center gap-6">
//           {team.map((m, i) => (
//             <li
//               key={m.name}
//               className="group w-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] text-left transition duration-300 hover:-translate-y-2 hover:border-[#e8643c]/60 hover:shadow-2xl hover:shadow-[#e8643c]/10 sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
//             >
//               {/* top: photo area */}
//               <div className="relative aspect-[5/4] overflow-hidden">
//                 <div
//                   aria-hidden="true"
//                   className={`absolute inset-0 bg-gradient-to-br ${m.glow}`}
//                 />

//                 {m.image ? (
//                   <img
//                     src={m.image}
//                     alt={m.name}
//                     loading="lazy"
//                     className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
//                   />
//                 ) : (
//                   <span
//                     aria-hidden="true"
//                     className="absolute inset-0 flex items-center justify-center text-8xl font-black tracking-[-0.04em] text-white/20 transition duration-500 group-hover:scale-110"
//                   >
//                     {initials(m.name)}
//                   </span>
//                 )}

//                 {/* fade to the card color so the text below is easy to read */}
//                 <div
//                   aria-hidden="true"
//                   className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b1313] to-transparent"
//                 />

//                 <span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs font-bold tracking-widest text-white/80 backdrop-blur">
//                   {String(i + 1).padStart(2, "0")}
//                 </span>
//                 <span className="absolute right-4 top-4 rounded-full border border-[#e8643c]/50 bg-[#e8643c]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffb59c] backdrop-blur">
//                   {m.tag}
//                 </span>
//               </div>

//               {/* bottom: info */}
//               <div className="p-6 pt-2">
//                 <h3 className="text-2xl font-black uppercase leading-tight tracking-[-0.02em] text-[#f5f0d8]">
//                   {m.name}
//                 </h3>
//                 <p className="mt-1 text-sm font-semibold text-[#e8643c]">{m.role}</p>
//                 <p className="mt-3 text-sm leading-relaxed text-slate-400">{m.bio}</p>

//                 <div className="mt-5 flex gap-3">
//                   <a
//                     href={m.github}
//                     aria-label={`${m.name} on GitHub`}
//                     className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-400 transition hover:border-[#e8643c] hover:bg-[#e8643c] hover:text-white"
//                   >
//                     <GithubIcon />
//                   </a>
//                   <a
//                     href={m.linkedin}
//                     aria-label={`${m.name} on LinkedIn`}
//                     className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-400 transition hover:border-[#e8643c] hover:bg-[#e8643c] hover:text-white"
//                   >
//                     <LinkedinIcon />
//                   </a>
//                 </div>
//               </div>
//             </li>
//           ))}
//         </ul>
//       </div>
//     </section>
//   );
// }


// import { useEffect, useRef, useState } from "react";

// type Member = {
//   tag: string;
//   name: string;
//   role: string;
//   bio: string;
//   image?: string; // optional: "/team/yassine.jpg"
//   github: string;
//   linkedin: string;
// };

// const team: Member[] = [
//   {
//     tag: "Frontend",
//     name: "Yassine El Hadi",
//     role: "Frontend Developer",
//     bio: "Builds the beautiful and responsive user interface, turning ideas into smooth and intuitive experiences.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "Backend",
//     name: "Imad Bennani",
//     role: "Backend Developer",
//     bio: "Develops the core logic, APIs and database systems that keep SyncTalk running.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "DevOps",
//     name: "Adam El Khir",
//     role: "DevOps Engineer",
//     bio: "Manages the infrastructure, deployment and CI/CD pipelines to ensure a stable and scalable platform.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "AI & Data",
//     name: "Mohamed El Amine",
//     role: "AI & Data Engineer",
//     bio: "Builds the AI feedback system and works on data processing to make learning smarter.",
//     github: "#",
//     linkedin: "#",
//   },
//   {
//     tag: "Full Stack",
//     name: "Oussama Zahir",
//     role: "Full Stack Developer",
//     bio: "Connects the frontend and backend, works on features and ensures everything works together.",
//     github: "#",
//     linkedin: "#",
//   },
// ];

// const initials = (name: string) =>
//   name
//     .split(" ")
//     .map((w) => w[0])
//     .slice(0, 2)
//     .join("");

// function GithubIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
//     </svg>
//   );
// }

// function LinkedinIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
//       <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
//     </svg>
//   );
// }

// function Avatar({ member, size }: { member: Member; size: string }) {
//   return member.image ? (
//     <img
//       src={member.image}
//       alt={member.name}
//       loading="lazy"
//       className={`${size} shrink-0 rounded-full border-2 border-[#e8643c] object-cover`}
//     />
//   ) : (
//     <span
//       aria-hidden="true"
//       className={`${size} flex shrink-0 items-center justify-center rounded-full border-2 border-[#e8643c] bg-[#e8643c]/10 font-bold text-orange-100`}
//     >
//       {initials(member.name)}
//     </span>
//   );
// }

// export default function Team() {
//   const listRef = useRef<HTMLOListElement>(null);
//   const [progress, setProgress] = useState(0);

//   // The orange part of the line grows while the user scrolls
//   useEffect(() => {
//     const onScroll = () => {
//       const el = listRef.current;
//       if (!el) return;
//       const rect = el.getBoundingClientRect();
//       const p = (window.innerHeight * 0.6 - rect.top) / rect.height;
//       setProgress(Math.min(1, Math.max(0, p)));
//     };
//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     window.addEventListener("resize", onScroll);
//     return () => {
//       window.removeEventListener("scroll", onScroll);
//       window.removeEventListener("resize", onScroll);
//     };
//   }, []);

//   return (
//     <section
//       id="team"
//       className="scroll-mt-20 bg-[#070d0d] px-4 py-24 font-['Poppins',sans-serif]"
//     >
//       <div className="mx-auto max-w-5xl">
//         <div className="text-center">
//           <span className="inline-block rounded-full border border-[#e8643c]/40 bg-[#e8643c]/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#e8643c]">
//             Our Team
//           </span>
//           <h2 className="mt-5 text-3xl font-black uppercase leading-[1.05] tracking-[-0.03em] text-[#f5f0d8] sm:text-6xl">
//             Meet the minds behind SyncTalk
//           </h2>
//           <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
//             Five developers. One mission. Making language learning more human.
//           </p>
//         </div>

//         <ol ref={listRef} className="relative mt-16 space-y-8 md:space-y-6">
//           {/* timeline line */}
//           <div
//             aria-hidden="true"
//             className="absolute inset-y-0 left-4 w-px -translate-x-1/2 bg-white/10 md:left-1/2"
//           >
//             <div
//               className="w-full bg-[#e8643c] transition-[height] duration-150"
//               style={{ height: `${progress * 100}%` }}
//             />
//           </div>

//           {team.map((m, i) => {
//             const cardLeft = i % 2 === 0;

//             return (
//               <li
//                 key={m.name}
//                 className="relative grid items-center gap-6 pl-12 md:grid-cols-2 md:gap-x-24 md:pl-0"
//               >
//                 {/* node on the line */}
//                 <span
//                   aria-hidden="true"
//                   className="absolute left-4 top-8 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#e8643c] bg-[#070d0d] md:left-1/2 md:top-1/2 md:-translate-y-1/2"
//                 />

//                 {/* card: everything about the person */}
//                 <div
//                   className={`rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left transition duration-200 hover:border-[#e8643c]/50 hover:bg-white/[0.05] sm:p-8 ${
//                     cardLeft ? "md:order-1" : "md:order-2"
//                   }`}
//                 >
//                   <div className="flex items-center gap-4">
//                     <span className="md:hidden">
//                       <Avatar member={m} size="h-12 w-12 text-sm" />
//                     </span>
//                     <span className="inline-block rounded-full border border-[#e8643c]/40 bg-[#e8643c]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#e8643c]">
//                       {m.tag}
//                     </span>
//                   </div>

//                   <h3 className="mt-5 text-2xl font-black uppercase leading-[1.05] tracking-[-0.03em] text-[#f5f0d8] sm:text-4xl">
//                     {m.name}
//                   </h3>
//                   <p className="mt-2 text-base font-normal tracking-wide text-slate-400">
//                     {m.role}
//                   </p>

//                   <p className="mt-4 text-[15px] font-normal leading-relaxed text-slate-200">
//                     {m.bio}
//                   </p>

//                   <div className="mt-5 flex gap-4 border-t border-white/10 pt-5 text-slate-400">
//                     <a
//                       href={m.github}
//                       aria-label={`${m.name} on GitHub`}
//                       className="transition hover:text-[#e8643c]"
//                     >
//                       <GithubIcon />
//                     </a>
//                     <a
//                       href={m.linkedin}
//                       aria-label={`${m.name} on LinkedIn`}
//                       className="transition hover:text-[#e8643c]"
//                     >
//                       <LinkedinIcon />
//                     </a>
//                   </div>
//                 </div>

//                 {/* opposite side: big number + photo (desktop only) */}
//                 <div
//                   className={`hidden items-center gap-5 md:flex ${
//                     cardLeft ? "md:order-2" : "md:order-1 flex-row-reverse"
//                   }`}
//                 >
//                   <span className="text-8xl font-black leading-none tracking-[-0.04em] text-white/[0.07] lg:text-9xl">
//                     {String(i + 1).padStart(2, "0")}
//                   </span>
//                   <Avatar member={m} size="h-20 w-20 text-xl" />
//                 </div>
//               </li>
//             );
//           })}
//         </ol>
//       </div>
//     </section>
//   );
// }

import { useEffect, useRef, useState } from "react";

type Member = {
  tag: string;
  name: string;
  role: string;
  bio: string;
  image?: string;
  github: string;
  linkedin: string;
};

const team: Member[] = [
  {
    tag: "Frontend",
    name: "Yassine El Hadi",
    role: "Frontend Developer",
    bio: "Builds the beautiful and responsive user interface, turning ideas into smooth and intuitive experiences.",
    github: "#",
    linkedin: "#",
  },
  {
    tag: "Backend",
    name: "Imad Bennani",
    role: "Backend Developer",
    bio: "Develops the core logic, APIs and database systems that keep SyncTalk running.",
    github: "#",
    linkedin: "#",
  },
  {
    tag: "DevOps",
    name: "Adam El Khir",
    role: "DevOps Engineer",
    bio: "Manages the infrastructure, deployment and CI/CD pipelines to ensure a stable and scalable platform.",
    github: "#",
    linkedin: "#",
  },
  {
    tag: "AI & Data",
    name: "Mohamed El Amine",
    role: "AI & Data Engineer",
    bio: "Builds the AI feedback system and works on data processing to make learning smarter.",
    github: "#",
    linkedin: "#",
  },
  {
    tag: "Full Stack",
    name: "Oussama Zahir",
    role: "Full Stack Developer",
    bio: "Connects the frontend and backend, works on features and ensures everything works together.",
    github: "#",
    linkedin: "#",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
    </svg>
  );
}

export default function Team() {
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  // The orange part of the line grows while the user scrolls
  useEffect(() => {
    const onScroll = () => {
      const el = listRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - rect.top) / rect.height;
      setProgress(Math.min(1, Math.max(0, p)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="team"
      className="scroll-mt-20 bg-[#070d0d] px-4 py-24 font-['Poppins',sans-serif]"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <span className="inline-block rounded-full border border-orange-500/60 bg-orange-500/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-orange-500">
            Our Team
          </span>
          <h2 className="mt-5 text-3xl font-black uppercase tracking-tight text-[#f5f0d8] sm:text-5xl">
            Meet the minds behind SyncTalk
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
            Five developers. One mission. Making language learning more human.
          </p>
        </div>

        <ol ref={listRef} className="relative mt-20 space-y-20 md:space-y-28">
          {/* the timeline line */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-4 w-px -translate-x-1/2 bg-white/10 md:left-1/2"
          >
            <div
              className="w-full bg-orange-500 transition-[height] duration-150"
              style={{ height: `${progress * 100}%` }}
            />
          </div>

          {team.map((m, i) => {
            const titleLeft = i % 2 === 0;

            return (
              <li
                key={m.name}
                className="relative grid gap-8 pl-12 md:grid-cols-2 md:gap-x-28 md:pl-0"
              >
                {/* node on the line */}
                <span
                  aria-hidden="true"
                  className="absolute left-4 top-1.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-orange-500 bg-[#070d0d] md:left-1/2"
                />

                {/* title side */}
                <div
                  className={
                    titleLeft
                      ? "md:order-1 md:text-right"
                      : "md:order-2 md:text-left"
                  }
                >
                  <span className="inline-block rounded-full border border-orange-500/50 bg-orange-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-500">
                    {m.tag}
                  </span>
                  <h3 className="mt-5 text-3xl font-black uppercase leading-[1.05] tracking-tight text-[#f5f0d8] sm:text-4xl">
                    {m.name}
                  </h3>
                  <p className="mt-4 text-lg text-slate-400">{m.role}</p>
                </div>

                {/* details side */}
                <div
                  className={
                    titleLeft
                      ? "md:order-2 md:text-left"
                      : "md:order-1 md:text-right"
                  }
                >
                  <div
                    className={`flex items-center gap-4 ${
                      titleLeft ? "" : "md:flex-row-reverse"
                    }`}
                  >
                    <span className="text-7xl font-black leading-none text-white/[0.06] sm:text-8xl">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {m.image ? (
                      <img
                        src={m.image}
                        alt={m.name}
                        loading="lazy"
                        className="h-14 w-14 rounded-full border-2 border-orange-500 object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-orange-500 bg-orange-500/10 text-base font-bold text-orange-100"
                      >
                        {initials(m.name)}
                      </span>
                    )}
                  </div>

                  <div
                    className={`mt-8 space-y-6 border-l border-white/10 pl-6 ${
                      titleLeft
                        ? ""
                        : "md:border-l-0 md:border-r md:pl-0 md:pr-6"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        About
                      </p>
                      <p className="mt-2 text-[15px] leading-relaxed text-slate-200">
                        {m.bio}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Connect
                      </p>
                      <div
                        className={`mt-2 flex gap-4 text-slate-400 ${
                          titleLeft ? "" : "md:justify-end"
                        }`}
                      >
                        <a
                          href={m.github}
                          aria-label={`${m.name} on GitHub`}
                          className="transition hover:text-orange-400"
                        >
                          <GithubIcon />
                        </a>
                        <a
                          href={m.linkedin}
                          aria-label={`${m.name} on LinkedIn`}
                          className="transition hover:text-orange-400"
                        >
                          <LinkedinIcon />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}