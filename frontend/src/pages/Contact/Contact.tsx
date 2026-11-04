import { useState } from "react";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react";
import Navbar from "../../components/Navbar/LandingPageNavbar";

const inputClass =
	"mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

export default function Contact() {
	const [submitted, setSubmitted] = useState(false);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const name = String(form.get("name") ?? "");
		const email = String(form.get("email") ?? "");
		const message = String(form.get("message") ?? "");
		const subject = encodeURIComponent(`SyncTalk support request from ${name}`);
		const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);

		window.location.href = `mailto:support@synctalk.io?subject=${subject}&body=${body}`;
		setSubmitted(true);
	}

	return (
		<>
			<Navbar />
			<main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-800 mt-14 lg:px-16">
				<div className="mx-auto grid max-w-6xl justify-center gap-10 lg:grid-cols-[360px_540px] lg:items-start">
					<section className="w-full">
						<p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">We are here to help</p>
						<h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">Contact SyncTalk</h1>
						<p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
							Have a question about your account, a conversation, or the platform? Send us a message and our team will help you find the right next step.
						</p>

						<div className="mt-8 space-y-4">
							<div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
								<Mail className="mt-1 text-indigo-600" size={22} />
								<div>
									<h2 className="font-semibold text-slate-950">Email support</h2>
									<a className="mt-1 block text-slate-600 hover:text-indigo-700" href="mailto:support@synctalk.io">
										support@synctalk.io
									</a>
								</div>
							</div>
							<div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
								<MessageCircle className="mt-1 text-emerald-600" size={22} />
								<div>
									<h2 className="font-semibold text-slate-950">Conversation help</h2>
									<p className="mt-1 text-slate-600">Include the session or account context so we can assist faster.</p>
								</div>
							</div>
							<div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
								<ShieldCheck className="mt-1 text-cyan-600" size={22} />
								<div>
									<h2 className="font-semibold text-slate-950">Safety concerns</h2>
									<p className="mt-1 text-slate-600">Report abuse or suspicious activity promptly through email support.</p>
								</div>
							</div>
						</div>
					</section>

					<form onSubmit={handleSubmit} className="w-full rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
						<h2 className="text-2xl font-bold text-slate-950">Send a message</h2>
						<p className="mt-2 text-slate-600">Your email app will open with the message ready to send.</p>

						<label className="mt-7 block text-sm font-semibold text-slate-900">
							Name
							<input className={inputClass} name="name" required maxLength={100} placeholder="Your name" />
						</label>
						<label className="mt-5 block text-sm font-semibold text-slate-900">
							Email
							<input className={inputClass} name="email" required type="email" maxLength={255} placeholder="you@example.com" />
						</label>
						<label className="mt-5 block text-sm font-semibold text-slate-900">
							Message
							<textarea className={`${inputClass} min-h-36 resize-y`} name="message" required maxLength={2000} placeholder="How can we help?" />
						</label>
						<button type="submit" className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200">
							Open email draft
						</button>
						{submitted && <p className="mt-4 text-sm text-emerald-700">Your email draft is ready to send.</p>}
					</form>
				</div>
			</main>
		</>
	);
}
