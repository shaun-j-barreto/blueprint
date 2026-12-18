"use client";

import { getApiErrorMessage } from "@/lib/utils";
import { useUpdateProfileMutation, type Profile } from "@/state/api";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

const JOB_TITLE_MAX = 80;
const BIO_MAX = 300;

type FieldErrors = {
  jobTitle?: string;
  bio?: string;
  form?: string;
};

const parseUpdateErrors = (error: unknown): FieldErrors => {
  const fieldErrors: FieldErrors = {};

  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: unknown }).data;

    if (typeof data === "object" && data !== null && "errors" in data) {
      const errors = (data as { errors?: unknown }).errors;

      if (Array.isArray(errors)) {
        for (const item of errors) {
          if (typeof item !== "object" || item === null) continue;

          const path = (item as { path?: unknown }).path;
          const message = (item as { message?: unknown }).message;

          if (
            (path === "jobTitle" || path === "bio") &&
            typeof message === "string"
          ) {
            fieldErrors[path] = message;
          }
        }
      }
    }
  }

  if (!fieldErrors.jobTitle && !fieldErrors.bio) {
    fieldErrors.form = getApiErrorMessage(
      error,
      "Could not save your profile. Please try again.",
    );
  }

  return fieldErrors;
};

const ProfileDetailsForm = ({ profile }: { profile: Profile }) => {
  const [saved, setSaved] = useState(() => ({
    jobTitle: profile.jobTitle ?? "",
    bio: profile.bio ?? "",
  }));
  const [jobTitle, setJobTitle] = useState(saved.jobTitle);
  const [bio, setBio] = useState(saved.bio);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaved, setIsSaved] = useState(false);
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

  const isDirty = jobTitle !== saved.jobTitle || bio !== saved.bio;

  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalized = {
      jobTitle: jobTitle.trim(),
      bio: bio.trim(),
    };
    const nextErrors: FieldErrors = {};

    if (normalized.jobTitle.length > JOB_TITLE_MAX) {
      nextErrors.jobTitle = `Job title must be ${JOB_TITLE_MAX} characters or fewer`;
    }

    if (normalized.bio.length > BIO_MAX) {
      nextErrors.bio = `Bio must be ${BIO_MAX} characters or fewer`;
    }

    if (nextErrors.jobTitle || nextErrors.bio) {
      setErrors(nextErrors);
      setIsSaved(false);
      return;
    }

    setErrors({});
    setIsSaved(false);

    try {
      await updateProfile({
        jobTitle: normalized.jobTitle || null,
        bio: normalized.bio || null,
      }).unwrap();

      setSaved(normalized);
      setJobTitle(normalized.jobTitle);
      setBio(normalized.bio);
      setIsSaved(true);
    } catch (error) {
      setErrors(parseUpdateErrors(error));
    }
  };

  const handleCancel = () => {
    setJobTitle(saved.jobTitle);
    setBio(saved.bio);
    setErrors({});
    setIsSaved(false);
  };

  const describedBy = (field: "jobTitle" | "bio", helpId: string) =>
    errors[field] ? `${helpId} ${field}-error` : helpId;

  return (
    <section aria-labelledby="profile-details-heading" className="bp-panel p-5">
      <p className="bp-eyebrow">About you</p>
      <h2
        id="profile-details-heading"
        className="text-brand-900 mt-1 text-base font-semibold"
      >
        Profile details
      </h2>
      <p className="text-brand-700 mt-1 text-xs leading-relaxed">
        These details appear in the People directory for your teammates.
      </p>

      <form className="mt-5" onSubmit={handleSubmit}>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label
              htmlFor="profile-job-title"
              className="text-brand-800 text-xs font-semibold"
            >
              Job title <span className="text-brand-700 font-normal">(optional)</span>
            </label>
            <span className="text-brand-700 text-[10px] tabular-nums">
              {jobTitle.length}/{JOB_TITLE_MAX}
            </span>
          </div>
          <input
            id="profile-job-title"
            name="jobTitle"
            type="text"
            value={jobTitle}
            onChange={(event) => {
              setJobTitle(event.target.value);
              setIsSaved(false);
              if (errors.jobTitle) {
                setErrors((current) => ({ ...current, jobTitle: undefined }));
              }
            }}
            maxLength={JOB_TITLE_MAX}
            placeholder="e.g. Product Designer"
            autoComplete="organization-title"
            disabled={isSaving}
            aria-invalid={Boolean(errors.jobTitle)}
            aria-describedby={describedBy("jobTitle", "jobTitle-help")}
            className="bp-input"
          />
          <p
            id="jobTitle-help"
            className={`mt-1.5 text-[11px] leading-relaxed ${
              errors.jobTitle
                ? "text-red-600 dark:text-red-400"
                : "text-brand-700"
            }`}
          >
            {errors.jobTitle ? (
              <span id="jobTitle-error">{errors.jobTitle}</span>
            ) : (
              "A short role description, such as “Product Designer”."
            )}
          </p>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label
              htmlFor="profile-bio"
              className="text-brand-800 text-xs font-semibold"
            >
              Bio <span className="text-brand-700 font-normal">(optional)</span>
            </label>
            <span className="text-brand-700 text-[10px] tabular-nums">
              {bio.length}/{BIO_MAX}
            </span>
          </div>
          <textarea
            id="profile-bio"
            name="bio"
            value={bio}
            onChange={(event) => {
              setBio(event.target.value);
              setIsSaved(false);
              if (errors.bio) {
                setErrors((current) => ({ ...current, bio: undefined }));
              }
            }}
            maxLength={BIO_MAX}
            rows={4}
            placeholder="What you work on, how you like to collaborate, or anything useful to the team."
            disabled={isSaving}
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={describedBy("bio", "bio-help")}
            className="bp-input h-auto min-h-28 resize-y py-2.5 leading-relaxed"
          />
          <p
            id="bio-help"
            className={`mt-1.5 text-[11px] leading-relaxed ${
              errors.bio
                ? "text-red-600 dark:text-red-400"
                : "text-brand-700"
            }`}
          >
            {errors.bio ? (
              <span id="bio-error">{errors.bio}</span>
            ) : (
              "Plain text, up to 300 characters. Line breaks are kept."
            )}
          </p>
        </div>

        {errors.form && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-1.5 border border-red-600/40 px-3 py-2.5 text-[11px] leading-relaxed font-medium text-red-700 dark:border-red-400/40 dark:text-red-300"
          >
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            {errors.form}
          </p>
        )}

        <div className="border-brand-500/70 mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-5">
            {isSaved && !isDirty && (
              <p
                role="status"
                className="text-brand-800 flex items-center gap-1.5 text-[11px] font-medium"
              >
                <CheckCircle2
                  className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400"
                  aria-hidden="true"
                />
                Changes saved.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={!isDirty || isSaving}
              className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 inline-flex h-9 cursor-pointer items-center justify-center border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isDirty || isSaving}
              className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving && (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};

export default ProfileDetailsForm;
