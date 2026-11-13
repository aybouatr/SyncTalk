import { useRef, useState } from "react";
import { useUserData } from "../../services/student.Api";
import useInterests from "../../services/interestsQuery";
import changePassword from "../../services/ChangePassword";
import EditProfileForm from "./EditProfileForm";
import EditInterests from "./EditIntersting";
import { getLanguageFlags } from "../../utils/language-flages";
import UploadImage from "../../services/image-upload.service";
import { updateProfile } from "../../services/profile";

import {
  CardHeader,
  EMPTY,
  Icon,
  InfoRow,
  PasswordField,
  TOPIC_ICONS,
  card,
  formatDate,
} from "./HelpersFunction";
import useLanguages from "../../services/languages.API";

type Tab = "overview" | "edit" | "password" | "interests";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "calendar" },
  { id: "edit", label: "Edit Profile", icon: "pencil" },
  { id: "password", label: "Change Password", icon: "lock" },
  { id: "interests", label: "Interests", icon: "star" },
];

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const FLAG_BOX =
  "grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl leading-none shadow-sm ring-1 ring-slate-100";

function Stat({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-6 py-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <div className="flex items-center gap-2 text-base font-bold text-indigo-950">{children}</div>
      </div>
    </div>
  );
}

function Profile() {
  const { data: user, isLoading, isError, refetch } = useUserData();
  const { data: allInterests = [], isLoading: isInterestsLoading, isError: isInterestsError } = useInterests();
  const { data: languages, isLoading: isLoadingLanguages, isError: isErrorLanguages } = useLanguages();

  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ old: "", new: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwStatus, setPwStatus] = useState<{ type: "error" | "success"; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const goToTab = (next: Tab) => {
    setTab(next);
    setNotice(null);
  };

  function handleProfileSaved() {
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Only JPEG, PNG and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadError("Image must be smaller than 5 MB.");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const response = await UploadImage(file);
      await updateProfile({ pathToProfileImage: response.url }, user?.id);
      setUploadedUrl(response.url);
      refetch();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setPreview(null);
      URL.revokeObjectURL(localUrl);
      setUploading(false);
    }
  };

  const topics = (user?.preferredTopicsToDiscuss ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const userInterests = allInterests.filter(
    (i) => ((user?.interest ?? 0) & i.valueToExtractInterests) !== 0
  );

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "New user";

  const setPw = (key: keyof typeof passwords) => (value: string) =>
    setPasswords((p) => ({ ...p, [key]: value }));

  const passwordsMatch = passwords.new !== "" && passwords.new === passwords.confirm;
  const pwRules = [
    { label: "At least 8 characters", ok: passwords.new.length >= 8 },
    { label: "Different from your old password", ok: passwords.new !== "" && passwords.new !== passwords.old },
    { label: "Both new passwords match", ok: passwordsMatch },
  ];
  const canSubmitPassword = passwords.old !== "" && pwRules.every((r) => r.ok);

  const loading = isLoading || isInterestsLoading || isLoadingLanguages;
  const failed = isError || isInterestsError || isErrorLanguages;

  return (
    <main className="mx-auto max-w-6xl space-y-4 px-5 py-6 sm:px-8">
      {loading && <p>Loading profile...</p>}
      {!loading && failed && <p role="alert">Could not load your profile.</p>}

      {user && (
        <>
          {/* Header banner: avatar, name, edit button, then the stats row */}
          <section className="relative isolate overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-indigo-50 to-violet-100">
            <svg
              aria-hidden
              viewBox="0 0 600 200"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-3/5 text-white/50"
            >
              <path d="M0 200 C150 120 250 220 400 130 S560 40 600 60 V200 Z" fill="currentColor" />
            </svg>

            <div className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
              <div className="flex shrink-0 flex-col items-center gap-2">
                <div className="relative">
                  <img
                    src={preview || uploadedUrl || user.pathToProfileImage || "/profile.png"}
                    alt={`${fullName}'s profile`}
                    className={`h-32 w-32 rounded-full border-4 border-white object-cover shadow-lg ring-1 ring-indigo-200 ${
                      uploading ? "opacity-60" : ""
                    }`}
                  />

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_TYPES.join(",")}
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    aria-label="Change profile picture"
                    className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#1cb0f6] text-white transition hover:bg-[#18a0e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1cb0f6] focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    <Icon name="pencil" className="h-4 w-4" />
                  </button>
                </div>

                {uploadError && (
                  <p role="alert" className="text-sm font-bold text-[#ea2b2b]">
                    {uploadError}
                  </p>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold tracking-tight text-indigo-950 sm:text-4xl">
                  {fullName}
                </h1>
                {user.firstName && (
                  <span className="mt-2 inline-block rounded-lg bg-white/70 px-3 py-1 text-sm font-semibold text-indigo-900">
                    @{user.lastName?.toLowerCase() || "user"}
                  </span>
                )}
                <p className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-indigo-900 sm:justify-start">
                  <Icon name="calendar" className="h-4 w-4" />
                  Member since {formatDate(user.joinDate)}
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
            </div>

            <div className="grid divide-y divide-indigo-100 border-t border-indigo-100 bg-white/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="flex items-center gap-3 px-6 py-4">
                <span className={FLAG_BOX}>{getLanguageFlags(user.nativeLanguage, languages)}</span>
                <div className="flex min-w-0 flex-col">
                  <span className="text-xs text-slate-500">Native Language</span>
                  <span className="text-base font-bold text-slate-900">{user.nativeLanguage ?? EMPTY}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 px-6 py-4">
                <span className={FLAG_BOX}>{getLanguageFlags(user.targetLanguage, languages)}</span>
                <div className="flex min-w-0 flex-col">
                  <span className="text-xs text-slate-500">Target Language</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">{user.targetLanguage ?? EMPTY}</span>
                    {user.levelTargetLanguage && (
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                        {user.levelTargetLanguage}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Stat icon="layers" label="Topics">
                {topics.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {topics.map((topic) => (
                      <li
                        key={topic}
                        className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-sm font-normal text-slate-500">No topics selected</span>
                )}
              </Stat>
            </div>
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

          {/* Edit tab */}
          {tab === "edit" && (
            <EditProfileForm
              user={user}
              onSaved={handleProfileSaved}
              onCancel={() => goToTab("overview")}
            />
          )}

          {/* Overview tab */}
          {tab === "overview" && (
            <div className="space-y-4">
              <section className={`${card} p-5`}>
                <CardHeader
                  icon="user"
                  title="Personal Information"
                  subtitle="Your detailed profile information."
                />
                <div className="mt-3 grid gap-x-10 md:grid-cols-2">
                  <InfoRow icon="user" label="First Name" value={user.firstName ?? EMPTY} />
                  <InfoRow icon="user" label="Last Name" value={user.lastName ?? EMPTY} />
                  <InfoRow icon="calendar" label="Date of Birth" value={formatDate(user.dateOfBirth)} />
                  <InfoRow icon="flag" label="Nationality" value={user.nationality ?? EMPTY} />
                  <InfoRow icon="phone" label="Phone Number" value={user.phoneNumber ?? EMPTY} />
                </div>
              </section>

              <section className={`${card} p-5`}>
                <CardHeader
                  icon="target"
                  title="Interests"
                  subtitle="Used to match you with similar people."
                />
                {userInterests.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {userInterests.map((i) => (
                      <li
                        key={i.id}
                        className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700"
                      >
                        {i.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">No interests selected yet.</p>
                )}
              </section>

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
                {topics.length > 0 ? (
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
                ) : (
                  <p className="mt-4 text-sm text-slate-500">No topics selected yet.</p>
                )}
              </section>
            </div>
          )}

          {/* Password tab */}
          {tab === "password" && (
            <section className={`${card} p-5`}>
              <CardHeader
                icon="lock"
                title="Change Password"
                subtitle="Update your password to keep your account secure."
              />
              <div className="mt-5 grid items-start gap-8 lg:grid-cols-2">
                <div className="rounded-2xl bg-indigo-50/60 p-5">
                  <p className="text-sm font-bold text-indigo-950">Your new password must have:</p>
                  <ul className="mt-3 space-y-2">
                    {pwRules.map((rule) => (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-2 text-sm font-medium transition ${
                          rule.ok ? "text-green-600" : "text-slate-500"
                        }`}
                      >
                        <span aria-hidden className="w-4 text-center font-bold">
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
                      className={pwStatus.type === "error" ? "text-sm text-red-600" : "text-sm text-green-600"}
                    >
                      {pwStatus.message}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleUpdatePassword}
                    disabled={pwSaving || !canSubmitPassword}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Icon name="lock" className="h-4 w-4" />
                    {pwSaving ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Interests tab */}
          {tab === "interests" && (
            <section className={`${card} p-5`}>
              <EditInterests />
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default Profile;