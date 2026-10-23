// import { useNavigate } from "react-router-dom";

// type Variant = "phone" | "bleed" | "inset";

// type Step = {
//   num: string;
//   description: string;
//   guidance: string;
//   image: string;
//   variant: Variant;
// };

// const steps: Step[] = [
//   {
//     num: "1",
//     description: "Create Your Account",
//     guidance: "Sign up in just seconds.",
//     image: "/createAccountImage.svg",
//     variant: "phone",
//   },
//   {
//     num: "2",
//     description: "Meet your Welcome Guide",
//     guidance: "Get ready with a friendly guide.",
//     image: "/step2-combined.png",
//     variant: "bleed",
//   },
//   {
//     num: "3",
//     description: "Get Matched & Talk",
//     guidance: "Enjoy your first 1:1 conversation.",
//     image: "/step3-combined.png",
//     variant: "inset",
//   },
// ];

// // How each image sits inside its card
// const imageBox: Record<Variant, string> = {
//   phone: "flex justify-center px-6", // phone touches the bottom border
//   bleed: "", // image goes edge to edge, touches the bottom
//   inset: "px-6 pb-6", // image has space on the sides and bottom
// };

// const imageSize: Record<Variant, string> = {
//   phone: "w-[60%]",
//   bleed: "w-full",
//   inset: "w-full",
// };

// function Cards({ num, description, guidance, image, variant }: Step) {
//   return (
//     <div className="max-w-6xl  flex h-full flex-col overflow-hidden rounded-3xl border border-indigo-300 bg-white text-left">
//       <div className="px-6 pt-8">
//         <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-400">
//           {num}
//         </span>
//         <h3 className="mt-6 text-2xl font-bold text-slate-900">{description}</h3>
//         <p className="mt-2 text-base text-gray-500">{guidance}</p>
//       </div>

//       <div className={`mt-auto pt-8 ${imageBox[variant]}`}>
//         <img
//           className={imageSize[variant]}
//           src={image}
//           alt={description}
//           loading="lazy"
//         />
//       </div>
//     </div>
//   );
// }

// export default function CallToAction() {
//   const navigate = useNavigate();

//   const onStart = () => {
//     navigate("/login");
//   };

//   return (
//     <section className="bg-gray-50 px-4 py-16 font-['Montserrat',sans-serif]">
//       <div className="mx-auto max-w-[1200px] text-center">
//         <h2 className="text-3xl font-bold  sm:text-4xl">
//           Start in 3 simple steps
//         </h2>

//         <p className="mt-4 text-lg">
//           Start your first conversation quickly and safely, with no complicated
//           steps.
//         </p>

//         <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
//           {steps.map((step) => (
//             <Cards key={step.num} {...step} />
//           ))}
//         </div>

//         <button
//           type="button"
//           onClick={onStart}
//           className="mt-10 inline-flex h-16 w-60 items-center justify-center gap-3 rounded-xl bg-indigo-600 text-lg font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2D6B] focus-visible:ring-offset-2 active:scale-[0.98]"
//         >
//           Start now
//         </button>
//       </div>
//     </section>
//   );
// }
// // import { useNavigate } from "react-router-dom";
// // import Step1Image from "../../../public/createAccountImage.svg";
// // import Step2Image from "../../../public/step2-combined-Photoroom.png";
// // import step3Image from "../../../public/step3-combined-Photoroom.png";

// // type Step = {
// //   num: string;
// //   description: string;
// //   guidance: string;
// //   image: string;
// //   // cardStyle?: string;
// //   // borderStyle?: string;
// // };

// // function Cards({ num, description, guidance, image }: Step) {
// //   return (
// //     <div className="max-w-xs rounded-2xl border border-slate-200 bg-white py-3 px-6 text shadow-sm text-align-right">
// //       <span className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-200 shadow-sm">
// //         {num}
// //       </span>
// //       <p className="text-2xl font-semibold">{description}</p>
// //       <p className="text-sm font-normal">{guidance}</p>
// //       <img  className="mt-8 w-full object-contain" src={image} alt={description} />
// //     </div>
// //   );
// // }

// // const steps: Step[] = [
// //   {
// //     num: "1",
// //     description: "Create Your Account",
// //     guidance: "Sign up in just seconds.",
// //     image: Step1Image,
// //   },
// //   {
// //     num: "2",
// //     description: "Meet Your Welcome Guide",
// //     guidance: "Get ready with a friendly guide.",
// //     image: Step2Image,
// //   },
// //   {
// //     num: "3",
// //     description: "Get Matched & Talk",
// //     guidance: "Enjoy your first 1:1 conversation.",
// //     image: step3Image,
// //   },
// // ];


// // export default function CallToAction() 
// // {
// //   const navigate = useNavigate();

// //   const onStart = () => {
// //     navigate("/login");
// //   };

// //   return (
// //     <section className="border-t border-slate-200 bg-gradient-to-b from-white to-indigo-50 px-4 py-20">
// //       <div className="mx-auto max-w-5xl text-center">
// //         <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
// //           Ready to meet someone new?
// //         </h2>

// //         <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600">
// //           Join thousands of curious minds having genuine 1-to-1 conversations
// //           right now.
// //         </p>
// //         <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
// //           {steps.map((step) => (
// //             <Cards
// //               key={step.num}
// //               num={step.num}
// //               description={step.description}
// //               guidance={step.guidance}
// //               image={step.image}
// //             />
// //           ))}
// //         </div>
// //         <button
// //           type="button"
// //           onClick={onStart}   
// //           className="mt-8 rounded-xl bg-indigo-600 px-8 py-4 text-lg font-bold text-white shadow-xl shadow-indigo-600/30 transition hover:scale-[1.03] hover:shadow-indigo-600/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
// //         >
// //           Start now
// //         </button>
// //       </div>
// //     </section>
// //   );
// // }

import { useNavigate } from "react-router-dom";

type Variant = "phone" | "bleed" | "inset";

type Step = {
  num: string;
  description: string;
  guidance: string;
  image: string;
  variant: Variant;
  crop?: boolean; // zoom in slightly to hide a border baked into the image
};

const steps: Step[] = [
  {
    num: "1",
    description: "Create Your Account",
    guidance: "Sign up in just seconds.",
    image: "/createAccountImage.svg",
    variant: "phone",
  },
  {
    num: "2",
    description: "Meet your Welcome Guide",
    guidance: "Get ready with a friendly guide.",
    image: "/step2-combined.png",
    variant: "bleed",
  },
  {
    num: "3",
    description: "Get Matched & Talk",
    guidance: "Enjoy your first 1:1 conversation.",
    image: "/step3-combined.png",
    variant: "inset",
    crop: true, // remove this line if the new image has no border
  },
];

// How each image sits inside its card
const imageBox: Record<Variant, string> = {
  phone: "flex justify-center px-6", // phone touches the bottom border
  bleed: "", // image goes edge to edge, touches the bottom
  inset: "px-6 pb-6", // image has space on the sides and bottom
};

const imageSize: Record<Variant, string> = {
  phone: "w-[60%]",
  bleed: "w-full",
  inset: "w-full",
};

function Cards({ num, description, guidance, image, variant, crop }: Step) {
  return (
    <div className="flex h-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-indigo-300 bg-white text-left">
      <div className="px-6 pt-8">
        <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-400">
          {num}
        </span>
        <h3 className="mt-6 text-2xl font-bold text-slate-900">{description}</h3>
        <p className="mt-2 text-base text-gray-500">{guidance}</p>
      </div>

      <div className={`mt-auto pt-8 ${imageBox[variant]}`}>
        <div className={crop ? "overflow-hidden rounded-2xl" : ""}>
          <img
            className={`${imageSize[variant]} ${crop ? "scale-[1.08]" : ""}`}
            src={image}
            alt={description}
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}

export default function CallToAction() {
  const navigate = useNavigate();

  const onStart = () => {
    navigate("/login");
  };

  return (
    <section className="bg-gray-50 px-4 py-16 font-['Montserrat',sans-serif]">
      <div className="mx-auto max-w-[1200px] text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">
          Start in 3 simple steps
        </h2>

        <p className="mt-4 text-lg">
          Start your first conversation quickly and safely, with no complicated
          steps.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <Cards key={step.num} {...step} />
          ))}
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-10 inline-flex h-16 w-60 items-center justify-center gap-3 rounded-xl bg-indigo-600 text-lg font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2D6B] focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          Start now
        </button>
      </div>
    </section>
  );
}