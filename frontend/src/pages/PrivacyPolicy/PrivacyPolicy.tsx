import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

export type LegalPage = "privacy" | "terms";

type LegalSection = { title: string; body: string };

type LegalDocumentProps = {
  title: string;
  intro: string;
  sections: LegalSection[];
  onClose?: () => void;
};

const privacySections: LegalSection[] = [
  {
    title: "Your account and profile",
    body: "SyncTalk uses your email to identify your account. If you register with a password, we store a password hash. If you choose Google sign-in, Google handles that sign-in. During profile setup we ask for your date of birth to check your age, your nationality, and the languages you speak and want to practise. You need to complete the required fields to finish registration. Your profile can also include interests, a phone number and a profile photo.",
  },
  {
    title: "Finding a partner and arranging a session",
    body: "Other signed-in students can see profile details such as your name, photo and languages when looking for a partner. We use your target language, level, interests and recent partners to suggest a match. When you schedule a session, we use the participants, time and booking status to manage invitations and reminders. Session history and speaking time appear in your dashboard.",
  },
  {
    title: "What happens to your microphone audio",
    body: "Your partner can hear and see you during a call. When the call connects, your browser also starts recording your microphone for speech feedback. When the app marks the call complete, it uploads that audio and your target language to SyncTalk. Our feedback service sends them to Google Gemini to check the speech, transcribe it and generate comments on your language practice. The feedback upload contains microphone audio only. If you leave before the app marks the session complete, the browser stops recording and skips the feedback upload.",
  },
  {
    title: "Storage and processing outside Morocco",
    body: "SyncTalk stores your account, profile and session history to provide the service. It saves the transcript and feedback under your student account. Each newly saved result replaces the previous result. The feedback service reads the uploaded audio to process the request. Google is a separate recipient and may process data outside Morocco.",
  },
  {
    title: "Your choices and rights",
    body: "You can edit your profile and change your password. If you prefer to keep your microphone audio out of AI feedback, you can use the profile and scheduling features without joining a call. Under Moroccan Law 09-08, you may request access to personal data about you, ask for inaccurate details to be corrected, or object to processing on legitimate grounds. Direct requests privately to the operator of the SyncTalk service you registered with. You can also raise a complaint with Morocco’s data protection authority, the CNDP.",
  },
];

const termsSections: LegalSection[] = [
  {
    title: "Who can use SyncTalk",
    body: "SyncTalk is for language practice. You must be at least 14 to register. Give accurate account information, keep your login details private and sign out on shared devices. If someone else gains access to your account, contact the operator of your SyncTalk service.",
  },
  {
    title: "Practising with a partner",
    body: "Treat your partner respectfully. You can decline an invitation or leave a call at any time. Harassment, threats, discrimination, impersonation and attempts to access another person’s account are prohibited. Ask your partner before making your own recording or sharing anything from a conversation.",
  },
  {
    title: "Calls and speech feedback",
    body: "When a practice call connects, SyncTalk records your microphone. Completing the session sends your audio for analysis by Google Gemini. The Privacy Policy explains what is sent and saved. Transcripts, scores and suggestions can contain mistakes. Use them as practice material and check feedback that seems wrong.",
  },
  {
    title: "Your content",
    body: "You keep ownership of what you submit. You give SyncTalk permission to display your profile to potential partners, transmit your conversation to your partner and process your speech for the feedback described above. Share only material you have permission to use. Keep passwords, payment details and other people’s private information out of your profile and calls.",
  },
  {
    title: "Safety and account access",
    body: "Leave a call if you feel unsafe and report abuse privately to the operator of your SyncTalk service. Include the approximate session time so the operator can identify it. SyncTalk may restrict access to investigate abuse, protect participants or meet legal obligations. You can stop using the service at any time and exercise the rights described in the Privacy Policy.",
  },
];

function LegalDocument({ title, intro, sections, onClose }: LegalDocumentProps) {
  return (
    <article
      className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-7 text-slate-800 shadow-2xl sm:p-10"
      onClick={(event) => event.stopPropagation()}
    >
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close legal information"
          className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X size={20} />
        </button>
      ) : (
        <Link to="/" className="text-sm font-semibold text-indigo-700 hover:text-indigo-900">
          SyncTalk
        </Link>
      )}
      <h1 id="legal-dialog-title" className="mt-2 text-3xl font-bold text-slate-950">{title}</h1>
      <p className="mt-4 leading-7 text-slate-600">{intro}</p>
      <div className="mt-8 space-y-7">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-semibold text-slate-950">{section.title}</h2>
            <p className="mt-2 leading-7 text-slate-600">{section.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-10 border-t border-slate-200 pt-5 text-sm text-slate-500">
        These pages describe the current SyncTalk service and may be updated as the product evolves.
      </p>
    </article>
  );
}

function documentFor(page: LegalPage) {
  return page === "privacy"
    ? {
        title: "Privacy Policy",
        intro: "SyncTalk helps people practise languages through scheduled conversations and peer-to-peer communication. This policy explains what information we use to provide that service and the choices available to you.",
        sections: privacySections,
      }
    : {
        title: "Terms of Service",
        intro: "By creating a SyncTalk account or using the service, you agree to these terms. SyncTalk is a language-practice platform intended for respectful, educational conversations between users.",
        sections: termsSections,
      };
}

export function LegalModal({ page, onClose }: { page: LegalPage; onClose: () => void }) {
  const legalDocument = documentFor(page);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="legal-dialog-title" className="w-full max-w-3xl">
        <LegalDocument {...legalDocument} onClose={onClose} />
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  const legalDocument = documentFor("privacy");
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 lg:px-16">
      <div className="mx-auto max-w-3xl">
        <LegalDocument {...legalDocument} />
      </div>
    </main>
  );
}

export function TermsOfService() {
  const legalDocument = documentFor("terms");
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 lg:px-16">
      <div className="mx-auto max-w-3xl">
        <LegalDocument {...legalDocument} />
      </div>
    </main>
  );
}

export default PrivacyPolicy;
