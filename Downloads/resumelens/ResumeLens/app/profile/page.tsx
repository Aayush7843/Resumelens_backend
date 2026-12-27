"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { CheckCircle2, Loader2, LogOut } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { DataSourceBadge } from "@/components/StatusBadge";
import { useWorkspace } from "@/hooks/useWorkspace";
import { formatDate } from "@/lib/format";
import { authService } from "@/services/authService";
import { UserProfile } from "@/types/user";

export default function ProfilePage() {
  const router = useRouter();
  const { user, updateUserProfileState, signOutUser, backendConnected } = useWorkspace();

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [targetRole, setTargetRole] = useState(user.targetRole);
  const [experienceLevel, setExperienceLevel] = useState<UserProfile["experienceLevel"]>(
    user.experienceLevel
  );
  const [institutionOrCompany, setInstitutionOrCompany] = useState(
    user.institutionOrCompany ?? ""
  );
  const [location, setLocation] = useState(user.location ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [skills, setSkills] = useState(user.skills?.join(", ") ?? "");
  const [profileImage, setProfileImage] = useState(user.profileImage ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);

  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email);
    setTargetRole(user.targetRole);
    setExperienceLevel(user.experienceLevel);
    setInstitutionOrCompany(user.institutionOrCompany ?? "");
    setLocation(user.location ?? "");
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
    setSkills(user.skills?.join(", ") ?? "");
    setProfileImage(user.profileImage ?? "");
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    setSaveError(null);
    setIsSaving(true);
    try {
      await updateUserProfileState({
        fullName: fullName.trim() || user.fullName,
        email: email.trim() || user.email,
        targetRole: targetRole.trim() || user.targetRole,
        experienceLevel,
        institutionOrCompany: institutionOrCompany.trim(),
        location: location.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
        profileImage: profileImage.trim(),
      });
      setSavedNotice(
        backendConnected
          ? "Profile saved to backend."
          : "Profile updated in Demo Mode (saved locally in this browser)."
      );
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);
    setSaveError(null);
    if (newPassword.length < 8) {
      setSaveError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setSaveError("New password fields do not match.");
      return;
    }
    try {
      await authService.updatePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordNotice("Password updated successfully.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not update your password.");
    }
  };

  const handleDeleteAccount = async () => {
    if (!backendConnected || !window.confirm("Permanently delete your account and saved analyses? This cannot be undone.")) {
      return;
    }
    setSaveError(null);
    try {
      await authService.deleteAccount();
      await signOutUser();
      router.replace("/");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not delete the account.");
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    router.push("/login");
  };

  return (
    <DashboardShell
      title="User Profile"
      description="Manage your account details, career target, and active session."
      actions={
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="rounded-lg border border-line bg-surface p-5 space-y-4 lg:col-span-8"
        >
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-sm font-semibold text-ink">Account Information</h2>
            <DataSourceBadge isDemo={!backendConnected} />
          </div>

          <div className="flex items-center gap-4">
            {profileImage ? (
              <Image
                src={profileImage}
                alt={`${fullName} profile`}
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-subtle text-lg font-semibold text-ink-secondary">
                {fullName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <label htmlFor="prof-image" className="block text-xs font-medium text-ink">
                Profile picture URL
              </label>
              <input
                id="prof-image"
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-ink">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-ink">
                Email address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-role" className="block text-xs font-medium text-ink">
                Target role
              </label>
              <input
                id="prof-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-level" className="block text-xs font-medium text-ink">
                Experience level
              </label>
              <select
                id="prof-level"
                value={experienceLevel}
                onChange={(e) =>
                  setExperienceLevel(e.target.value as UserProfile["experienceLevel"])
                }
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="student">Student / Final-Year</option>
                <option value="entry">Entry-Level (0–2 yrs)</option>
                <option value="mid">Mid-Level (2–5 yrs)</option>
                <option value="senior">Senior (5+ yrs)</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-org" className="block text-xs font-medium text-ink">
                College / Company
              </label>
              <input
                id="prof-org"
                type="text"
                value={institutionOrCompany}
                onChange={(e) => setInstitutionOrCompany(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-loc" className="block text-xs font-medium text-ink">
                Location
              </label>
              <input
                id="prof-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-medium text-ink">Phone</label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prof-bio" className="block text-xs font-medium text-ink">Bio</label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={1200}
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prof-skills" className="block text-xs font-medium text-ink">Skills</label>
              <input
                id="prof-skills"
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Comma-separated skills"
                className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {saveError && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {saveError}
            </p>
          )}
          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <div className="flex justify-end border-t border-line pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save profile
            </button>
          </div>
        </form>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-lg border border-line bg-surface p-5 space-y-3">
            <h2 className="text-sm font-semibold text-ink">Session Summary</h2>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-ink-muted">User ID</dt>
                <dd className="font-mono text-ink">{user.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Created</dt>
                <dd className="font-mono text-ink">{formatDate(user.createdAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Auth Mode</dt>
                <dd className="text-ink">
                  {backendConnected ? "Secure Backend Cookie" : "Local Demo Session"}
                </dd>
              </div>
            </dl>
          </div>
          {backendConnected && (
            <>
              <div className="rounded-lg border border-line bg-surface p-5 space-y-2">
                <h2 className="text-sm font-semibold text-ink">Resume Statistics</h2>
                <p className="text-xs text-ink-secondary">Total analyses: {user.totalResumes ?? 0}</p>
                <p className="text-xs text-ink-secondary">Average score: {user.averageResumeScore ?? 0}/100</p>
                <p className="text-xs text-ink-secondary">Latest ATS score: {user.latestAtsScore ?? "—"}</p>
              </div>
              <form onSubmit={handlePasswordUpdate} className="rounded-lg border border-line bg-surface p-5 space-y-3">
                <h2 className="text-sm font-semibold text-ink">Update Password</h2>
                <input
                  type="password"
                  autoComplete="current-password"
                  aria-label="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  required
                  className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  aria-label="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (8+ characters)"
                  required
                  className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  aria-label="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
                />
                {passwordNotice && <p role="status" className="text-xs text-emerald-700">{passwordNotice}</p>}
                <button type="submit" className="rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle">
                  Update password
                </button>
              </form>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="w-full rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                Delete account and data
              </button>
            </>
          )}
        </aside>
      </div>
    </DashboardShell>
  );
}
