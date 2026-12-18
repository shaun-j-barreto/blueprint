import { ROLE_LABELS } from "@/lib/permissions";
import type { Profile } from "@/state/api";
import {
  CalendarDays,
  Eye,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

const formatMemberSince = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const DetailRow = ({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
    <span className="text-brand-700 mt-0.5 shrink-0" aria-hidden="true">
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <dt className="text-brand-700 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase">
        {label}
      </dt>
      <dd className="text-brand-900 mt-0.5 text-xs font-medium break-words">
        {children}
      </dd>
    </div>
  </div>
);

const ProfileAccountCard = ({ profile }: { profile: Profile }) => (
  <aside aria-labelledby="profile-account-heading" className="bp-panel h-fit p-5">
    <p className="bp-eyebrow">Account</p>
    <h2
      id="profile-account-heading"
      className="text-brand-900 mt-1 text-base font-semibold"
    >
      Account summary
    </h2>

    <dl className="divide-brand-500/60 mt-4 divide-y">
      <DetailRow label="Username" icon={<Lock className="h-3.5 w-3.5" />}>
        {profile.username}
        <span className="text-brand-700 mt-1 block text-[10px] font-normal">
          Usernames are unique and can&apos;t be changed here.
        </span>
      </DetailRow>

      <DetailRow label="Email" icon={<Mail className="h-3.5 w-3.5" />}>
        <span className="break-all">{profile.email}</span>
      </DetailRow>

      <DetailRow
        label="Workspace role"
        icon={<ShieldCheck className="h-3.5 w-3.5" />}
      >
        {ROLE_LABELS[profile.role]}
      </DetailRow>

      <DetailRow label="Teams" icon={<Users className="h-3.5 w-3.5" />}>
        {profile.teams.length > 0 ? (
          <span className="flex flex-wrap gap-1.5">
            {profile.teams.map((team) => (
              <span
                key={team.id}
                className="border-brand-500/70 bg-brand-200 text-brand-700 inline-flex max-w-full items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold"
              >
                <span className="truncate">{team.teamName}</span>
              </span>
            ))}
          </span>
        ) : (
          <span className="text-brand-700 font-normal">No teams</span>
        )}
      </DetailRow>

      <DetailRow
        label="Member since"
        icon={<CalendarDays className="h-3.5 w-3.5" />}
      >
        {formatMemberSince(profile.createdAt)}
      </DetailRow>
    </dl>

    <div className="border-brand-500/70 bg-brand-200/60 mt-4 flex items-start gap-2 border p-3">
      <Eye
        className="text-brand-700 mt-0.5 h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
      />
      <p className="text-brand-700 text-[11px] leading-relaxed">
        Your photo, job title and bio are visible to everyone in this
        workspace. Role and teams are managed by an owner or admin, and email
        changes aren&apos;t available here.
      </p>
    </div>
  </aside>
);

export default ProfileAccountCard;
