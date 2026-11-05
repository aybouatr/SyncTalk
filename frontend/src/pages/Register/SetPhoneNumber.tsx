// import Navbar  from "../Login/Navbar";
// import StepProgress from "../../components/Register/StepProgress";
// import PhoneInput from "react-phone-number-input";
// import "react-phone-number-input/style.css";
// import { useState } from "react";

      

// function PhoneNumbersInput() {
//   const [value, setValue] = useState();
//   return (
//     <PhoneInput
//         className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
//         placeholder="Enter phone number"
//         value={value}
//         onChange={setValue}/>
//   )
// }


// export default function SetPhoneNumber()
// {

//     return(
//         <>
//         <Navbar />
//         <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28">
//         <header className="mb-8 space-y-4">
//           <StepProgress current={3} total={3} />
//           <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//             Almost done!
//           </h1>
//           <div className="space-y-1 text-sm leading-6 text-slate-500">
//             <p>SyncTalk only use your number to confirm your identity</p>
//             <p className="font-bold text-black">It won't be visible to other users.</p>
//           </div>
//         </header>

//       <div className="mb-4">
//         <div className="flex items-center gap-2">
//           <p className="font-bold text-sm">Mobile number</p>
//           <span className="text-slate-400 text-sm">(optional)</span>
//         </div>

//         <PhoneNumbersInput />
//       </div>
//         <button
//             // onClick={handleSetProfile}
//             type="submit"
//             className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700">
//             Continue
//             </button>      
//         </main>
//         </>
//     );
// }

// import { useState } from "react";
// import PhoneInput from "react-phone-number-input";
// import "react-phone-number-input/style.css";
// import Navbar from "../Login/Navbar";
// import StepProgress from "../../components/Register/StepProgress";

// function PhoneNumberInput() {
//   const [value, setValue] = useState<string | undefined>();

//   return (
//     <PhoneInput
//       className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20"
//       placeholder="Enter phone number"
//       value={value}
//       onChange={setValue}
//     />
//   );
// }

// export default function SetPhoneNumber() {
//   return (
//     <>
//       <Navbar />
//       <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28">
//         <header className="mb-8 space-y-4">
//           <StepProgress current={3} total={3} />
//           <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//             Almost done!
//           </h1>
//           <div className="space-y-1 text-sm leading-6 text-slate-500">
//             <p>SyncTalk only uses your number to confirm your identity.</p>
//             <p className="font-bold text-slate-900">
//               It won't be visible to other users.
//             </p>
//           </div>
//         </header>

//         <div className="mb-4 space-y-2">
//           <div className="flex items-center gap-2">
//             <p className="text-sm font-bold">Mobile number</p>
//             <span className="text-sm text-slate-400">(optional)</span>
//           </div>
//           <PhoneNumberInput />
//         </div>

// <div className="flex w-full gap-3">
//   <button
//     type="button"
//     className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40"
//   >
//     Skip
//   </button>
//   <button
//     type="submit"
//     className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 hover:shadow-indigo-700/30 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2"
//   >
//     Continue
//   </button>
// </div>
//       </main>
//     </>
//   );
// }


// import { useState } from "react";
// import PhoneInput from "react-phone-number-input";
// import "react-phone-number-input/style.css";
// import Navbar from "../../components/Navbar/LoginNavbar";
// import StepProgress from "../../components/Register/StepProgress";
// import { useNavigate } from "react-router-dom";
// import { useRegisterData } from "../../hooks/useRegisterData";

// type PhoneNumberInputProps = {
//   value: string | undefined;
//   onChange: (value: string | undefined) => void;
// };

// function PhoneNumberInput({ value, onChange }: PhoneNumberInputProps) {

//   return (
//     <PhoneInput
//       international
//       defaultCountry="MA"
//       placeholder="Enter phone number"
//       value={value}
//       onChange={onChange}
//       className="
//         flex w-full gap-3
//         [&_.PhoneInputCountry]:m-0
//         [&_.PhoneInputCountry]:rounded-xl
//         [&_.PhoneInputCountry]:border
//         [&_.PhoneInputCountry]:border-slate-300
//         [&_.PhoneInputCountry]:bg-white
//         [&_.PhoneInputCountry]:px-4
//         [&_.PhoneInputCountry]:py-3
//         [&_.PhoneInputCountry]:transition
//         [&_.PhoneInputCountry]:focus-within:border-indigo-500
//         [&_.PhoneInputCountry]:focus-within:ring-2
//         [&_.PhoneInputCountry]:focus-within:ring-indigo-500/20
//         [&_.PhoneInputInput]:min-w-0
//         [&_.PhoneInputInput]:flex-1
//         [&_.PhoneInputInput]:rounded-xl
//         [&_.PhoneInputInput]:border
//         [&_.PhoneInputInput]:border-slate-300
//         [&_.PhoneInputInput]:bg-white
//         [&_.PhoneInputInput]:px-4
//         [&_.PhoneInputInput]:py-3
//         [&_.PhoneInputInput]:text-sm
//         [&_.PhoneInputInput]:outline-none
//         [&_.PhoneInputInput]:transition
//         [&_.PhoneInputInput]:focus:border-indigo-500
//         [&_.PhoneInputInput]:focus:ring-2
//         [&_.PhoneInputInput]:focus:ring-indigo-500/20
//       "
//     />
//   );
// }

// export default function SetPhoneNumber() {
  
//   const navigate = useNavigate();
//   const { data, updateData } = useRegisterData();
//   const [phone, setPhone] = useState<string | undefined>(data.phoneNumber || undefined);

//   function goNext(value: string)
//   {
//     updateData({ phoneNumber: value });
//     navigate("/interesting");
//   }
//   return (
//     <>
//       <Navbar />
//       <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-4">
//         <header className="mb-8 space-y-4">
//           <StepProgress current={3} total={3} onBack={() => navigate("/setyourprofile")} />
//           <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//             Almost done!
//           </h1>
//           <div className="space-y-1 text-sm leading-6 text-slate-500">
//             <p>SyncTalk only uses your number to confirm your identity.</p>
//             <p className="font-bold text-slate-900">
//               It won't be visible to other users.
//             </p>
//           </div>
//         </header>

//         <div className="mb-8 space-y-2">
//           <div className="flex items-center gap-2">
//             <p className="text-sm font-bold text-slate-900">Mobile number</p>
//             <span className="text-sm text-slate-400">(optional)</span>
//           </div>
//           <PhoneNumberInput value={phone} onChange={setPhone} />
//         </div>

//         <div className="flex w-full items-center gap-3">
//           <button
//             type="button"
//             onClick={() => goNext("")}
//             className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40"
//           >
//             Skip
//           </button>
//           <button
//             onClick={() => goNext(phone ?? "")}
//             type="button"
//             className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 hover:shadow-indigo-700/30 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2"
//           >
//             Continue
//           </button>
//         </div>
//       </main>
//     </>
//   );
// }

import { useState } from "react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import Navbar from "../../components/Navbar/LoginNavbar";
import StepProgress from "../../components/Register/StepProgress";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "../../hooks/useRegisterData";

type PhoneNumberInputProps = {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
};

function PhoneNumberInput({ value, onChange }: PhoneNumberInputProps) {

  return (
    <PhoneInput
      international
      defaultCountry="MA"
      placeholder="Enter phone number"
      value={value}
      onChange={onChange}
      className="
        flex w-full gap-3
        [&_.PhoneInputCountry]:m-0
        [&_.PhoneInputCountry]:rounded-xl
        [&_.PhoneInputCountry]:border
        [&_.PhoneInputCountry]:border-slate-300
        [&_.PhoneInputCountry]:bg-white
        [&_.PhoneInputCountry]:px-4
        [&_.PhoneInputCountry]:py-3
        [&_.PhoneInputCountry]:transition
        [&_.PhoneInputCountry]:focus-within:border-indigo-500
        [&_.PhoneInputCountry]:focus-within:ring-2
        [&_.PhoneInputCountry]:focus-within:ring-indigo-500/20
        [&_.PhoneInputInput]:min-w-0
        [&_.PhoneInputInput]:flex-1
        [&_.PhoneInputInput]:rounded-xl
        [&_.PhoneInputInput]:border
        [&_.PhoneInputInput]:border-slate-300
        [&_.PhoneInputInput]:bg-white
        [&_.PhoneInputInput]:px-4
        [&_.PhoneInputInput]:py-3
        [&_.PhoneInputInput]:text-sm
        [&_.PhoneInputInput]:outline-none
        [&_.PhoneInputInput]:transition
        [&_.PhoneInputInput]:focus:border-indigo-500
        [&_.PhoneInputInput]:focus:ring-2
        [&_.PhoneInputInput]:focus:ring-indigo-500/20
      "
    />
  );
}

export default function SetPhoneNumber() {
  
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();
  const [phone, setPhone] = useState<string | undefined>(data.phoneNumber || undefined);

  function goNext(value: string)
  {
    updateData({ phoneNumber: value });
    navigate("/interesting");
  }
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-4">
        <header className="mb-8 space-y-4">
          <StepProgress current={3} total={3} onBack={() => navigate("/setyourprofile")} />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Almost done!
          </h1>
          <div className="space-y-1 text-sm leading-6 text-slate-500">
            <p>SyncTalk only uses your number to confirm your identity.</p>
            <p className="font-bold text-slate-900">
              It won't be visible to other users.
            </p>
          </div>
        </header>

        <div className="mb-8 space-y-2">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-slate-900">Mobile number</p>
            <span className="text-sm text-slate-400">(optional)</span>
          </div>
          <PhoneNumberInput value={phone} onChange={setPhone} />
        </div>

        <div className="flex w-full items-center gap-3">
          <button
            type="button"
            onClick={() => goNext("")}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40"
          >
            Skip
          </button>
          <button
            onClick={() => goNext(phone ?? "")}
            type="button"
            className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 hover:shadow-indigo-700/30 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2"
          >
            Continue
          </button>
        </div>
      </main>
    </>
  );
}