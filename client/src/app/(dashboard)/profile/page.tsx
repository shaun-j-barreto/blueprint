"use client";

import { ErrorPanel, PageHeader } from "@/components/directory";
import ProfileAccountCard from "@/components/profile/ProfileAccountCard";
import ProfileDetailsForm from "@/components/profile/ProfileDetailsForm";
import ProfilePhotoCard from "@/components/profile/ProfilePhotoCard";
import { ROLE_LABELS } from "@/lib/permissions";
import { useGetProfileQuery } from "@/state/api";
import { ShieldCheck } from "lucide-react";

const ProfileSkeleton = () => (
  <div
    className="mx-auto w-full max-w-5xl px-4 pb-10 xl:px-6"
    aria-busy="true"
  >
    <div className="pt-5 pb-4">
      <div className="bg-brand-400 h-2.5 w-16 animate-pulse motion-reduce:animate-none" />
      <div className="bg-brand-400 mt-2.5 h-7 w-44 animate-pulse motion-reduce:animate-none" />
      <div className="bg-brand-500/70 mt-2.5 h-3 w-72 max-w-full animate-pulse motion-reduce:animate-none" />
    </div>

    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-4">
        <div className="bp-panel animate-pulse p-5 motion-reduce:animate-none">
          <div className="bg-brand-400 h-2.5 w-20" />
          <div className="mt-4 flex items-center gap-4">
            <div className="bg-brand-400 h-24 w-24 shrink-0" />
            <div className="flex-1 space-y-2.5">
              <div className="bg-brand-400 h-9 w-36" />
              <div className="bg-brand-500/70 h-3 w-full max-w-sm" />
            </div>
          </div>
        </div>

        <div className="bp-panel animate-pulse p-5 motion-reduce:animate-none">
          <div className="bg-brand-400 h-2.5 w-16" />
          <div className="bg-brand-400 mt-4 h-11 w-full" />
          <div className="bg-brand-400 mt-4 h-28 w-full" />
          <div className="border-brand-500/60 mt-5 flex justify-end gap-2 border-t pt-4">
            <div className="bg-brand-400 h-9 w-20" />
            <div className="bg-brand-400 h-9 w-28" />
          </div>
        </div>
      </div>

      <div className="bp-panel h-80 animate-pulse p-5 motion-reduce:animate-none">
        <div className="bg-brand-400 h-2.5 w-16" />
        <div className="bg-brand-400 mt-4 h-4 w-36" />
        <div className="mt-5 space-y-4">
          {[0, 1, 2, 3, 4].map((item) => (
            <div key={item} className="space-y-1.5">
              <div className="bg-brand-500/70 h-2.5 w-20" />
              <div className="bg-brand-400 h-3.5 w-32" />
            </div>
          ))}
        </div>
      </div>
    </div>

    <span role="status" className="sr-only">
      Loading your profile…
    </span>
  </div>
);

const ProfilePage = () => {
  const { data: profile, isLoading, isError, refetch } = useGetProfileQuery();

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (isError || !profile) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 pb-10 xl:px-6">
        <PageHeader
          eyebrow="Account"
          title="Your profile"
          subtitle="Manage how you appear to your teammates."
        />
        <ErrorPanel
          title="Could not load your profile"
          hint="An error occurred while fetching your profile details. Check your connection and try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 xl:px-6">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        subtitle="Manage how you appear to your teammates."
        right={
          <span className="border-brand-500 bg-brand-200 text-brand-800 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-semibold">
            <ShieldCheck
              className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            {ROLE_LABELS[profile.role]}
          </span>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <ProfilePhotoCard profile={profile} />
          <ProfileDetailsForm key={profile.id} profile={profile} />
        </div>

        <ProfileAccountCard profile={profile} />
      </div>
    </div>
  );
};

export default ProfilePage;
