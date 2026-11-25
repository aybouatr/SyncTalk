import Navbar from "../../components/Navbar/LoginNavbar";
import StepProgress from "../../components/Register/StepProgress";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "../../hooks/useRegisterData";
import type { Sex } from "../../types/register";
import {validateName} from "../../hooks/UseEditProfileForm";
import { useState, type ChangeEvent } from "react";

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];


function FieldError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

export default function CompleteProfile() {
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();

  const [form, setForm] = useState({
    firstName: data.firstName ?? "",
    lastName: data.lastName ?? "",
  });

  const errors = {
    firstName: validateName(form.firstName.trim(), "First name"),
    lastName: validateName(form.lastName.trim(), "Last name"),
  };
  const [touched, setTouched] = useState({ firstName: false, lastName: false });

  const setField =
    (name: "firstName" | "lastName") => (e: ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.value })); 
      const isValid = !errors.firstName && !errors.lastName && form.firstName.trim() && form.lastName.trim();
      
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pt-28 pb-12 mt-4">
        <header className="mb-8">
          <StepProgress current={1} total={3} onBack={() => navigate("/register")} />
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What's your name?
          </h1>
          <div className="space-y-1 text-sm leading-6 text-slate-500">
            <p>SyncTalk is a community built on safety and trust.</p>
            <p>Please enter accurate information.</p>
          </div>
        </header>

        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            updateData({
              firstName: String(formData.get("firstName")).trim(),
              lastName: String(formData.get("lastName")).trim(),
              sex: formData.get("sex") as Sex,
            });
            navigate("/setyourprofile");
          }}
        >
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-800">
              Legal name
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="mb-2 block text-sm text-slate-600">
                  First name
                </label>
                <input
                  maxLength={30}
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  defaultValue={data.firstName}
                  required
                  onBlur={() => setTouched((t) => ({ ...t, firstName: true }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  onChange={setField("firstName")}
                />
                <FieldError message={touched.firstName ? errors.firstName : null} />
              </div>
              <div>
                <label htmlFor="lastName" className="mb-2 block text-sm text-slate-600">
                  Last name
                </label>
                <input
                  maxLength={30}
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last name"
                  defaultValue={data.lastName}
                  required
                  onBlur={() => setTouched((t) => ({ ...t, lastName: true }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  onChange={setField("lastName")}
                />
                <FieldError message={touched.lastName ? errors.lastName : null} />

              </div>
            </div>
            <p className="text-xs text-slate-500">
              Everyone uses their legal name on SyncTalk.
            </p>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold text-slate-800">Sex</legend>
            <div className="grid grid-cols-2 gap-3">
              {SEX_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-3 text-center text-sm font-medium text-slate-500 transition hover:border-slate-400 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 has-[:checked]:text-indigo-700 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500/20"
                >
                  <input
                    type="radio"
                    name="sex"
                    value={option.value}
                    defaultChecked={data.sex === option.value}
                    required
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <button
            disabled={!isValid}
            type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700"
          >
            Continue
          </button>
        </form>
      </main>
    </>
  );
}