import { useEffect, useState } from "react";
import FeatureList from "./FeatureList";
import SyncTalkFeedback from "./SyncTalkFeedback";
import type { Feedback } from "../../types/feedback";

const items = [
  "Structured 3-to-10 minute focused conversations",
  "Real-time audio check & echo cancellation",
  "Private, encrypted, and distraction-free environment",
];

export default function AiFeedbackLog() {
  const [data, setData] = useState<Feedback | null>(null);

    useEffect(() => {
      let cancelled = false;
    
      const load = async () => {
        try {
          const res = await fetch("/api/ai-feedback");
          if (!res.ok) 
            throw new Error(`HTTP ${res.status}`);
          const json: Feedback = await res.json();
          if (!cancelled) 
            setData(json);
        } catch (err) 
        {
          console.error("Failed to load feedback:", err);
        }
      };
  
      load();
      const id = setInterval(load, 8000);
  
      return () => {
        cancelled = true;
        clearInterval(id);
      };
    }, []);

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 rounded-3xl border border-slate-200 bg-white p-10 shadow-lg dark:border-slate-700 dark:bg-slate-900 lg:grid-cols-2">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-600">
          Why SyncTalk?
        </p>
        <h2 className="mb-4 text-3xl font-bold text-slate-900 dark:text-slate-100">
          Engineered for authentic human depth.
        </h2>
        <p className="mb-6 text-slate-600 dark:text-slate-300">
          Traditional social networks are cluttered with noise and endless feeds.
          SyncTalk brings back the intimacy of voice and genuine human dialogue.
        </p>
        <FeatureList items={items} />
      </div>

      {data ? (
        <SyncTalkFeedback data={data} />
      ) : (
        <p className="text-center text-slate-500 dark:text-slate-400">Loading...</p>
      )}
    </div>
  );
}



// import FeatureList from "./FeatureList";
// import SyncTalkFeedback from "./SyncTalkFeedback";

// const items = [
//   "Structured 3-to-10 minute focused conversations",
//   "Real-time audio check & echo cancellation",
//   "Private, encrypted, and distraction-free environment",
// ];

// export default function AiFeedbackLog() {
//   return (
//     <div className="mx-auto grid max-w-[1250px] grid-cols-1 items-center gap-12 rounded-3xl border border-slate-200 bg-white p-10 shadow-lg lg:grid-cols-2">
//       {/* Child 1: left side */}
//       <div>
//         <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-600">
//           Why SyncTalk?
//         </p>
//         <h2 className="mb-4 text-3xl font-bold text-slate-900">
//           Engineered for authentic human depth.
//         </h2>
//         <p className="mb-6 text-slate-600">
//           Traditional social networks are cluttered with noise and endless feeds.
//           SyncTalk brings back the intimacy of voice and genuine human dialogue.
//         </p>
//         <FeatureList items={items} />
//       </div>

//       {/* Child 2: right side */}
//       <SyncTalkFeedback />
//     </div>
//   );
// }




// import FeatureList from "./FeatureList";
// import SyncTalkFeedback from "./SynctalkAiFeedbackLog";

// const Items = [
//     'Structured 3-to-10 minute focused conversations',
//     'Real-time audio check & echo cancellation',
//     'Private, encrypted, and distraction-free environment'
// ];


// function AiFeedbackLog() {
//   return (
//         <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 rounded-3xl border border-slate-200 bg-white p-10 shadow-lg lg:grid-cols-2">
//             <p className="text-cyan-400 font-semibold text-xs uppercase tracking-wider mb-2 block">Why SyncTalk?</p>
//             <div className="text-slate-900 text-2xl font-bold mb-4">
//                 <h1>Engineered for authentic human </h1>
//                 <h1>depth.</h1>
//             </div>
//             <div>
//                 <p className="text-slate-900">Traditional social networks are cluttered with noise and endless feeds.</p>
//                 <p className="text-slate-900">SyncTalk brings back the intimacy of voice and genuine human</p>
//                 <p className="text-slate-900">dialogue.</p>
//                 <FeatureList items={Items}/>
//             </div >
//             <div className="mt-6">
                    
//             </div>   
//             <div className="mx-100 mb-200">
//                 <SyncTalkFeedback />
//             </div>
//         </div>
//   );
// }

// export default AiFeedbackLog; 