import { useMyProfile } from "@/hooks/useProfile";
import AvatarCard from "./components/AvatarCard";
import ProfileInfoForm from "./components/ProfileInfoForm";
import ChangePasswordForm from "./components/ChangePasswordForm";
import GoogleAccountCard from "./components/GoogleAccountCard";

export default function ProfilePage() {
  const { data: profile, isLoading, isError } = useMyProfile();

  if (isLoading)
    return (
      <div className="wrapper py-24 text-center text-base-content/50">
        Đang tải hồ sơ...
      </div>
    );
  if (isError || !profile) {
    return (
      <div className="wrapper py-24 text-center text-error">
        Không tải được hồ sơ, vui lòng thử lại sau.
      </div>
    );
  }

  return (
    <div className="wrapper py-16 md:py-24">
      <div className="mx-auto max-w-2xl space-y-8">
        <h1 className="font-display text-4xl font-black tracking-tight uppercase">
          Hồ sơ của tôi
        </h1>
        <AvatarCard profile={profile} />
        <ProfileInfoForm profile={profile} />
        {profile.authProvider === "Google" ? (
          <GoogleAccountCard />
        ) : (
          <ChangePasswordForm />
        )}
      </div>
    </div>
  );
}
