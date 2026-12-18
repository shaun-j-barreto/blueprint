import { UserAvatar } from "@/components/UserAvatar";
import { User } from "@/state/api";

type Props = {
  user: User;
};

const UserCard = ({ user }: Props) => {
  return (
    <div className="border-brand-500 bg-brand-200 hover:border-brand-900 flex items-center gap-4 border p-5 transition-colors">
      <UserAvatar user={user} size="xl" title={user.username} />

      <div className="min-w-0 flex-1">
        <h3 className="text-brand-900 truncate text-base font-semibold">
          {user.username}
        </h3>
        <p className="text-brand-800 truncate text-sm">{user.email}</p>
      </div>
    </div>
  );
};

export default UserCard;
