import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import type { UserProfile } from "../../types/user";
import { fetchUserProfile } from "../../services/profile";
import changePassword from "../../services/ChangePassword";
import EditProfileForm from "./EditProfileForm";

import {
  CardHeader,
  EMPTY,
  Icon,
  InfoRow,
  PasswordField,
  StatCard,
  TOPIC_ICONS,
  card,
  formatDate,
} from "./HelpersFunction";

type Tab = "overview" | "edit" | "password";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "calendar" },
  { id: "edit", label: "Edit Profile", icon: "pencil" },
  { id: "password", label: "Change Password", icon: "lock" },
];

function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ old: "", new: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwStatus, setPwStatus] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  useEffect(() => {
    async function getProfile() {
      try {
        setUser(await fetchUserProfile());
      } catch {
        setError("Could not load your profile.");
      } finally {
        setLoading(false);
      }
    }
    getProfile();
  }, []);

  console.log("user profile is:", user?.firstName);
  const goToTab = (next: Tab) => {
    setTab(next);
    setNotice(null);
  };

  // Called by the form after the server saved the data
  function handleProfileSaved(updated: UserProfile) {
    setUser(updated);
    setTab("overview");
    setNotice("Profile updated.");
  }

  async function handleUpdatePassword() {
    setPwSaving(true);
    setPwStatus(null);

    try {
      if (!user) {
        throw new Error("Could not identify your profile.");
      }

      await changePassword(user.id, passwords.old, passwords.new);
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
    .map((t) => t.trim())
    .filter(Boolean);

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "New user";

  const setPw = (key: keyof typeof passwords) => (value: string) =>
    setPasswords((p) => ({ ...p, [key]: value }));

  const passwordsMatch = passwords.new !== "" && passwords.new === passwords.confirm;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-4 px-5 py-6 sm:px-8">
        {loading && <p>Loading profile...</p>}
        {error && <p role="alert">{error}</p>}

        {user && (
          <>
            {/* Header banner */}
            <section className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-indigo-50 to-violet-100 p-6 sm:flex-row sm:p-8">
              <svg
                aria-hidden
                viewBox="0 0 600 200"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-3/5 text-white/50"
              >
                <path d="M0 200 C150 120 250 220 400 130 S560 40 600 60 V200 Z" fill="currentColor" />
              </svg>

              <div className="relative shrink-0">
                <img
                  src={user.pathToProfileImage || "/profile.png"}
                  alt={`${fullName}'s profile`}
                  className="h-32 w-32 rounded-full border-4 border-white object-cover ring-1 ring-gray-300"
                />
                <span
                  aria-label="Online"
                  className="absolute bottom-2 right-2 h-5 w-5 rounded-full border-2 border-white bg-green-500"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold tracking-tight text-indigo-950 sm:text-4xl">
                  {fullName}
                </h1>
                <span className="mt-2 inline-block rounded-lg bg-indigo-100/80 px-3 py-1 text-sm font-semibold text-indigo-900">
                  @{user.username}
                </span>
                <p className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-indigo-900 sm:justify-start">
                  <Icon name="calendar" className="h-4 w-4" />
                  Joined {formatDate(user.joinDate)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => goToTab("edit")}
                className="flex items-center gap-2 rounded-xl border border-indigo-400 bg-white/70 px-6 py-2.5 font-semibold text-indigo-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Icon name="pencil" className="h-4 w-4" />
                Edit Profile
              </button>
            </section>

            {/* Stat cards */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon="calendar" label="Join Date">
                {formatDate(user.joinDate)}
              </StatCard>
              <StatCard icon="globe" label="Native Language">
                {user.nativeLanguage ?? EMPTY}
              </StatCard>
              <StatCard icon="target" label="Target Language">
                {user.targetLanguage ?? EMPTY}
                {user.levelTargetLanguage && (
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                    {user.levelTargetLanguage}
                  </span>
                )}
              </StatCard>
              <StatCard icon="layers" label="Interests">
                {topics.length}
              </StatCard>
            </section>

            {/* Tabs */}
            <nav className="flex gap-6 border-b border-indigo-100" role="tablist">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => goToTab(t.id)}
                  className={`-mb-px flex items-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition ${
                    tab === t.id
                      ? "border-indigo-600 text-indigo-700"
                      : "border-transparent text-slate-700 hover:text-indigo-600"
                  }`}
                >
                  <Icon name={t.icon} className="h-4 w-4" />
                  {t.label}
                </button>
              ))}
            </nav>

            {notice && (
              <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                {notice}
              </p>
            )}

            {tab === "edit" && (
              <EditProfileForm
                user={user}
                onSaved={handleProfileSaved}
                onCancel={() => goToTab("overview")}
              />
            )}

            {(tab === "overview" || tab === "password") && (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                {/* Personal information */}
                {tab === "overview" && (
                  <section className={`${card} p-5`}>
                    <CardHeader icon="user" title="Personal Information" subtitle="Your detailed profile information." />
                    <div className="mt-3">
                      <InfoRow icon="user" label="First Name" value={user.firstName ?? EMPTY} />
                      <InfoRow icon="user" label="Last Name" value={user.lastName ?? EMPTY} />
                      <InfoRow icon="calendar" label="Date of Birth" value={formatDate(user.dateOfBirth)} />
                      <InfoRow icon="flag" label="Nationality" value={user.nationality ?? EMPTY} />
                      <InfoRow icon="phone" label="Phone Number" value={user.phoneNumber ?? EMPTY} />
                      <InfoRow icon="target" label="Interest (Mask)" hint value={user.interest} />
                      <InfoRow icon="message" label="Preferred Topics to Discuss" value={user.preferredTopicsToDiscuss ?? EMPTY} />
                    </div>
                  </section>
                )}

                <div className={`space-y-4 ${tab === "password" ? "lg:col-span-2" : ""}`}>
                  {/* Topics */}
                  {tab === "overview" && (
                    <section className={`${card} p-5`}>
                      <CardHeader
                        icon="message"
                        title="Topics to Discuss"
                        subtitle="Your preferred conversation topics."
                        action={
                          <button
                            type="button"
                            onClick={() => goToTab("edit")}
                            className="flex items-center gap-1.5 rounded-xl border border-indigo-200 px-4 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                          >
                            <Icon name="pencil" className="h-4 w-4" />
                            Edit
                          </button>
                        }
                      />
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {topics.map((topic) => (
                          <li
                            key={topic}
                            className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700"
                          >
                            <Icon name={TOPIC_ICONS[topic.toLowerCase()] ?? "message"} className="h-4 w-4" />
                            {topic}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Change password */}
                  <section className={`${card} p-5`}>
                    <CardHeader
                      icon="lock"
                      title="Change Password"
                      subtitle="Update your password to keep your account secure."
                    />
                    <div className="mt-4 space-y-3">
                      <PasswordField label="Old Password" value={passwords.old} onChange={setPw("old")} />
                      <PasswordField label="New Password" value={passwords.new} onChange={setPw("new")} />
                      <PasswordField label="Confirm Password" value={passwords.confirm} onChange={setPw("confirm")} />
                      {passwords.confirm !== "" && !passwordsMatch && (
                        <p role="alert" className="text-sm text-red-600">
                          Passwords do not match.
                        </p>
                      )}
                      {pwStatus && (
                        <p
                          role={pwStatus.type === "error" ? "alert" : "status"}
                          className={pwStatus.type === "error" ? "text-sm text-red-600" : "text-sm text-green-600"}
                        >
                          {pwStatus.message}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={handleUpdatePassword}
                        disabled={pwSaving || !passwords.old || !passwordsMatch}
                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Icon name="lock" className="h-4 w-4" />
                        {pwSaving ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default Profile;
