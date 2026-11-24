import { useState } from "react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import Navbar from "../../components/Navbar/LoginNavbar";
import StepProgress from "../../components/Register/StepProgress";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "../../hooks/useRegisterData";
import { isValidPhoneNumber } from "react-phone-number-input";

export type PhoneNumberInputProps = {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
};

export function PhoneNumberInput({ value, onChange }: PhoneNumberInputProps) {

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

  const isValid = !!phone && isValidPhoneNumber(phone);
  
  function goNext() {
    if (!isValid || !phone) return; // safety guard
    updateData({ phoneNumber: phone });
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
          <p className="text-sm font-bold text-slate-900">Mobile number</p>
          <PhoneNumberInput value={phone} onChange={setPhone} />
        </div>

        <button
          onClick={goNext}
          type="button"
          disabled={!isValid}
          className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 hover:shadow-indigo-700/30 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:bg-indigo-600 disabled:active:scale-100"
        >
          Continue
        </button>
      </main>
    </>
  );
}