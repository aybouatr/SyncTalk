import Navbar  from "../Login/Navbar";
import StepProgress from "../../components/Register/StepProgress";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { useState } from "react";

function PhoneNumbersInput() {
  const [value, setValue] = useState();
  return (
    <PhoneInput
        className="border bg-white py-3 px-4 rounded-xl border-gray-600 inline-block mt-1"
      placeholder="Enter phone number"
      value={value}
      onChange={setValue}/>
  )
}


// function validate({number}) : Error
// {
//     if (number.lenght > 10)

// }

export default function SetPhoneNumber()
{

    return(
        <>
        <Navbar />
        <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28">
        <header className="mb-8 space-y-4">
          <StepProgress current={3} total={3} />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Almost done!
          </h1>
          <div className="space-y-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            <p>SyncTalk only use your number to confirm your identity</p>
            <p className="font-bold text-black">It won't be visible to other users.</p>
          </div>
        </header>
        <div className="mb-4">
            <p className="font-bold">Mobile number</p>
            <PhoneNumbersInput />
        </div>
        <div>
        <button
            // onClick={handleSetProfile}
            type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700">
            Continue
            </button>
        </div>       
        </main>
        </>
    );
}