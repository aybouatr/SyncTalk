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
    title: "Information we collect",
    body: "When you register, we collect account details such as your email address and password hash, along with profile information you choose to provide, including your name, languages, interests, phone number, nationality, and profile image. We also receive session and activity information needed to operate the dashboard and match you with conversation partners.",
  },
  {
    title: "How we use information",
    body: "We use this information to authenticate accounts, create and display profiles, recommend or connect language partners, schedule sessions, maintain service security, respond to support requests, and improve reliability. We do not display your password and we do not use it as profile data.",
  },
  {
    title: "Calls and peer communication",
    body: "SyncTalk uses browser communication features such as WebRTC for conversations. Audio, video, and other call data may travel directly between participants and is not treated as public profile information. Review your browser permissions and share only information you are comfortable disclosing to another participant.",
  },
  {
    title: "Sharing and retention",
    body: "Your profile details are shared with authenticated SyncTalk users when needed for partner discovery and sessions. We do not sell personal information. We retain account and profile records while your account is active and as reasonably needed for security, legal obligations, dispute resolution, and service recovery.",
  },
  {
    title: "Your choices and security",
    body: "You can review and update profile information from the profile page and change your password at any time. You should keep your credentials private and sign out of shared devices. We use authenticated requests, password hashing, and access controls, but no internet service can guarantee absolute security.",
  },
  {
    title: "Contact",
    body: "For privacy questions or requests concerning your account, contact the SyncTalk team through the support channel provided by your deployment.",
  },
];

const termsSections: LegalSection[] = [
  {
    title: "Eligibility and accounts",
    body: "You must meet the minimum age requirement shown during registration and provide accurate information. You are responsible for keeping your credentials secure and for activity performed through your account. Notify the service team promptly if you believe your account has been compromised.",
  },
  {
    title: "Acceptable use",
    body: "Use SyncTalk lawfully and respectfully. Do not harass, threaten, exploit, impersonate, or discriminate against other users; upload malicious code; interfere with the service; attempt unauthorized access; or use another person’s information without permission.",
  },
  {
    title: "Profiles and conversations",
    body: "You are responsible for the content and personal information you add to your profile or share in a conversation. Do not share passwords, payment details, or sensitive personal information with conversation partners. Partner availability and conversation quality are not guaranteed.",
  },
  {
    title: "Your content",
    body: "You keep ownership of content you submit. You grant SyncTalk the limited permission needed to store, display, transmit, and process that content to operate the service. Remove content you no longer want displayed, subject to necessary records for security or legal compliance.",
  },
  {
    title: "Service changes and termination",
    body: "Features may change as SyncTalk develops. We may restrict or suspend access when necessary to protect users, investigate abuse, or comply with law. You may stop using the service at any time. Provisions concerning security, content, and responsibility continue where their nature requires it.",
  },
  {
    title: "Disclaimer and contact",
    body: "SyncTalk is provided as a communication and learning tool. Use appropriate judgment when meeting or speaking with other users, and report unsafe or abusive behavior through the support channel provided by your deployment.",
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
