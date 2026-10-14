// import Navbar  from "../Login/Navbar";
// // import { useState } from "react";
// export default function CompleteProfile()
// {
//     // const [FirstName,SentFirstName] = useState("");
//     // const [LastName,SentLastName] = useState("");

//     return (
//         <>
//             <Navbar />            
//             <div className="mt-32 grid justify-center items-center">
//                 <div className="mb-4">
//                     <p className="font-bold text-3xl mt-4 mb-3">what's your name</p>
//                     <div className="text-sm text-gray-500">
//                         <p>SyncTalk is a community where everyone's safety and trust.</p>
//                         <p>Please enter accurate information.</p>
//                     </div>
//                 </div>
//               <form className="">
//                  <label  className="font-bold" htmlFor="firstName">Name</label><br></br>
//                 <div className="flex gap-3">
//                     <input
//                         className="border rounded-lg py-3 px-2"
//                         id="firstName"
//                         type="text"
//                         // onChange={SentFirstName}
//                         required
//                         placeholder="First name"
//                     />
//                     <input
//                         className="border rounded-lg py-2 px-4"
//                         id="lastName"
//                         type="text"
//                         placeholder="Last Name"
//                         // onChange={SentLastName}
//                         required
//                     />
//                 </div>
//                 <p className="text-sm text-gray-600 mb-6">Everyone uses their legal name on SyncTalk.</p>

//                 <label htmlFor="nickname">Nickname (optional)</label><br></br>
//                 <input
//                     className="bg-gray-200 border rounded-lg py-3 px-38"
//                     id="nickname"
//                     type="text"
//                     placeholder="Nick Name"
//                     // onChange={SentNickName}
//                 /><br></br>
//                 <button  className="bg-indigo-700 border rounded-lg py-3 px-38 mt-3 px-38" type="submit">Continue</button>
//             </form>
//             </div>
//         </>
//     );
// }
import Navbar from "../Login/Navbar";
import StepProgress from "../../components/Register/StepProgress";
import { useNavigate } from "react-router-dom";

export default function CompleteProfile()
{
    const navigate = useNavigate();
    function handleSetProfile()
    {
        navigate("/setyourprofile");
    }
    return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pt-28 pb-12">
        <header className="mb-8">
          <StepProgress current={1} total={3} />
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            What's your name?
          </h1>
          <div className="space-y-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            <p>SyncTalk is a community built on safety and trust.</p>
            <p>Please enter accurate information.</p>
          </div>
        </header>

        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            console.log({
              firstName: formData.get("firstName"),
              lastName: formData.get("lastName"),
              nickname: formData.get("nickname"),
            });
          }}
        >
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Legal name
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="mb-2 block text-sm text-slate-600 dark:text-slate-400">
                  First name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="mb-2 block text-sm text-slate-600 dark:text-slate-400">
                  Last name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last name"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Everyone uses their legal name on SyncTalk.
            </p>
          </fieldset>
          <div className="space-y-2">
            <label htmlFor="nickname" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Nickname <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="nickname"
              name="nickname"
              type="text"
              autoComplete="nickname"
              placeholder="Choose a nickname"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose how other people identify you.
            </p>
          </div>
          <button
            onClick={handleSetProfile}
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
