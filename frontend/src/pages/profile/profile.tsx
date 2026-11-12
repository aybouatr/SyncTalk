import { useState } from "react";
import Navbar from "../../components/Navbar";
import { useUserData } from "../../services/student.Api";
import changePassword from "../../services/ChangePassword";
import EditProfileForm from "./EditProfileForm";
import useInterests from "../../services/interestsQuery";
import EditInterests from "./EditIntersting";

import {
  CardHeader,
  EMPTY,
  Icon,
  InfoRow,
  PasswordField,
  // TOPIC_ICONS,
  formatDate,
} from "./HelpersFunction";

type Tab = "overview" | "edit" | "password" | "interests";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "edit", label: "Edit profile" },
  { id: "password", label: "Password" },
  { id: "interests", label: "Interests" },
];

// Duolingo-style card: thick light-grey border, big radius, no soft shadow.
const duoCard = "rounded-2xl border-2 border-[#e5e5e5] bg-white";

// Small flag helper (add more languages when you need them).
const FLAGS: Record<string, string> = {
  english: "🇬🇧",
  french: "🇫🇷",
  spanish: "🇪🇸",
  german: "🇩🇪",
  arabic: "🇸🇦",
  italian: "🇮🇹",
  portuguese: "🇵🇹",
  chinese: "🇨🇳",
  japanese: "🇯🇵",
  korean: "🇰🇷",
};

const flagOf = (lang?: string | null) => (lang ? FLAGS[lang.toLowerCase()] ?? "🌐" : null);

// One cell of the stats strip under the header.
function Stat({
  icon,
  color,
  label,
  children,
}: {
  icon: string;
  color: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-[#afafaf]">{label}</p>
        <div className="flex flex-wrap items-center gap-2 text-base font-extrabold text-[#4b4b4b]">
          {children}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-xl font-extrabold text-[#4b4b4b]">{children}</h2>;
}

function Profile() {
  const { data: user, isLoading, isError, refetch } = useUserData();
  const {
    // data: allInterests = [],
    isLoading: isInterestsLoading,
    isError: isInterestsError,
  } = useInterests();

  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ old: "", new: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwStatus, setPwStatus] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const goToTab = (next: Tab) => {
    setTab(next);
    setNotice(null);
  };

  async function handleProfileSaved() {
    refetch();
    setTab("overview");
    setNotice("Profile updated.");
  }

  async function handleUpdatePassword() {
    setPwSaving(true);
    setPwStatus(null);

    try {
      await changePassword(passwords.old, passwords.new);
      setPasswords({ old: "", new: "", confirm: "" });
      setPwStatus({ type: "success", message: "Password updated." });
    } catch (err) {
      setPwStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setPwSaving(false);
    }
  }

  const topics = (user?.preferredTopicsToDiscuss ?? "")
    .split(",")
    .map((t: string) => t.trim())
    .filter(Boolean);

  // Decode the mask: keep only the interests whose bit is set
  // const userInterests = allInterests.filter(
  //   (i) => ((user?.interest ?? 0) & i.valueToExtractInterests) !== 0
  // );

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "New user";

  const setPw = (key: keyof typeof passwords) => (value: string) =>
    setPasswords((p) => ({ ...p, [key]: value }));

  const passwordsMatch = passwords.new !== "" && passwords.new === passwords.confirm;
  const pwRules = [
    { label: "At least 8 characters", ok: passwords.new.length >= 8 },
    {
      label: "Different from your old password",
      ok: passwords.new !== "" && passwords.new !== passwords.old,
    },
    { label: "Both new passwords match", ok: passwordsMatch },
  ];
  const canSubmitPassword = passwords.old !== "" && pwRules.every((r) => r.ok);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-6 px-5 py-8 sm:px-8">
        {/* FIX: your old code had a precedence bug (|| and && mixed). Parentheses fix it. */}
        {(isLoading || isInterestsLoading) && (
          <p className="font-bold text-[#afafaf]">Loading profile...</p>
        )}
        {(isError || isInterestsError) && (
          <p role="alert" className="font-bold text-[#ea2b2b]">
            Could not load your profile.
          </p>
        )}

        {user && (
          <>
            {/* ───────── Header (Duolingo: name, username, joined, flags) ───────── */}
            <section className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              <div className="relative shrink-0">
                <img
                  src={user.pathToProfileImage || "/profile.png"}
                  alt={`${fullName}'s profile`}
                  className="h-36 w-36 rounded-full border-2 border-[#e5e5e5] object-cover"
                />
                <button
                  type="button"
                  onClick={() => goToTab("edit")}
                  aria-label="Edit profile"
                  className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#1cb0f6] text-white transition hover:bg-[#18a0e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1cb0f6] focus-visible:ring-offset-2"
                >
                  <Icon name="pencil" className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold text-[#4b4b4b]">{fullName}</h1>
                {user.firstName && (
                  <p className="text-base font-medium text-[#afafaf]">
                    @{user.lastName?.toLowerCase() || "user"}
                  </p>
                )}
                <p className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-[#777] sm:justify-start">
                  <Icon name="calendar" className="h-4 w-4" />
                  Member since {formatDate(user.joinDate)}
                </p>
                <p className="mt-3 flex items-center justify-center gap-2 text-2xl sm:justify-start">
                  {flagOf(user.nativeLanguage) && (
                    <span title={`Native: ${user.nativeLanguage}`}>{flagOf(user.nativeLanguage)}</span>
                  )}
                  {flagOf(user.targetLanguage) && (
                    <span title={`Learning: ${user.targetLanguage}`}>{flagOf(user.targetLanguage)}</span>
                  )}
                </p>
              </div>

            </section>

            {/* Stats strip (under the header) */}
            <section
              className={`${duoCard} grid divide-y-2 divide-[#e5e5e5] sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0`}
            >
              <Stat icon="globe" color="bg-[#ddf4ff] text-[#1cb0f6]" label="Native Language">
                {user.nativeLanguage ?? EMPTY}
              </Stat>
              <Stat icon="target" color="bg-[#d7ffb8] text-[#58a700]" label="Target Language">
                {user.targetLanguage ?? EMPTY}
                {user.levelTargetLanguage && (
                  <span className="rounded-full border-2 border-[#84d8ff] bg-[#ddf4ff] px-2 py-0.5 text-xs font-bold text-[#1899d6]">
                    {user.levelTargetLanguage}
                  </span>
                )}
              </Stat>
              <Stat icon="layers" color="bg-[#fff0c2] text-[#ffa800]" label="Topics">
                {topics.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {topics.map((topic: string) => (
                      <li
                        key={topic}
                        className="rounded-full border-2 border-[#e5e5e5] px-2 py-0.5 text-xs font-bold text-[#4b4b4b]"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-sm font-medium text-[#afafaf]">No topics selected</span>
                )}
              </Stat>
            </section>

            {/* ───────── Tabs (Duolingo: blue underline, bold small labels) ───────── */}
            <nav className="flex gap-2 border-b-2 border-[#e5e5e5]" role="tablist">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => goToTab(t.id)}
                  className={`-mb-0.5 border-b-4 px-4 py-3 text-sm font-extrabold uppercase tracking-wide transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1cb0f6] ${
                    tab === t.id
                      ? "border-[#1cb0f6] text-[#1cb0f6]"
                      : "border-transparent text-[#afafaf] hover:text-[#777]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            {notice && (
              <p
                role="status"
                className="rounded-2xl border-2 border-[#58cc02] bg-[#d7ffb8] px-4 py-3 text-sm font-bold text-[#58a700]"
              >
                {notice}
              </p>
            )}

            {/* ───────── Edit tab ───────── */}
            {tab === "edit" && (
              <EditProfileForm
                user={user}
                onSaved={handleProfileSaved}
                onCancel={() => goToTab("overview")}
              />
            )}

              {/* ───────── Overview tab ───────── */}
            {tab === "overview" && (
              <section className="w-full">
                <SectionTitle>Personal information</SectionTitle>
                <div className={`${duoCard} w-full p-5`}>
                  <div className="grid gap-x-10 md:grid-cols-2">
                    <InfoRow icon="user" label="First Name" value={user.firstName ?? EMPTY} />
                    <InfoRow icon="user" label="Last Name" value={user.lastName ?? EMPTY} />
                    <InfoRow icon="calendar" label="Date of Birth" value={formatDate(user.dateOfBirth)} />
                    <InfoRow icon="flag" label="Nationality" value={user.nationality ?? EMPTY} />
                    <InfoRow icon="phone" label="Phone Number" value={user.phoneNumber ?? EMPTY} />
                  </div>
                </div>
              </section>
            )}
            {/* ───────── Password tab ───────── */}
            {tab === "password" && (
              <section className={`${duoCard} p-5`}>
                <CardHeader
                  icon="lock"
                  title="Change password"
                  subtitle="Update your password to keep your account secure."
                />
                <div className="mt-5 grid items-start gap-8 lg:grid-cols-2">
                  <div className="rounded-2xl border-2 border-[#84d8ff] bg-[#ddf4ff] p-5">
                    <p className="text-sm font-extrabold text-[#1899d6]">Your new password must have:</p>
                    <ul className="mt-3 space-y-2">
                      {pwRules.map((rule) => (
                        <li
                          key={rule.label}
                          className={`flex items-center gap-2 text-sm font-bold transition ${
                            rule.ok ? "text-[#58a700]" : "text-[#777]"
                          }`}
                        >
                          <span aria-hidden className="w-4 text-center">
                            {rule.ok ? "✓" : "•"}
                          </span>
                          {rule.label}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <PasswordField label="Old Password" value={passwords.old} onChange={setPw("old")} />
                    <PasswordField label="New Password" value={passwords.new} onChange={setPw("new")} />
                    <PasswordField label="Confirm Password" value={passwords.confirm} onChange={setPw("confirm")} />

                    {pwStatus && (
                      <p
                        role={pwStatus.type === "error" ? "alert" : "status"}
                        className={
                          pwStatus.type === "error"
                            ? "text-sm font-bold text-[#ea2b2b]"
                            : "text-sm font-bold text-[#58a700]"
                        }
                      >
                        {pwStatus.message}
                      </p>
                    )}

                    {/* Duolingo green chunky button */}
                    <button
                      type="button"
                      onClick={handleUpdatePassword}
                      disabled={pwSaving || !canSubmitPassword}
                      className="rounded-2xl border-b-4 border-[#58a700] bg-[#58cc02] px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white transition hover:bg-[#61e002] active:translate-y-[2px] active:border-b-2 disabled:cursor-not-allowed disabled:border-[#e5e5e5] disabled:bg-[#e5e5e5] disabled:text-[#afafaf]"
                    >
                      {pwSaving ? "Updating..." : "Update password"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* ───────── Interests tab ───────── */}
            {tab === "interests" && (
              <section className={`${duoCard} p-5`}>
                <EditInterests />
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default Profile;