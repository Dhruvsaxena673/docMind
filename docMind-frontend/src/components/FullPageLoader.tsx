import { Spinner } from "./ui/Spinner";
import { LogoMark } from "./Logo";
import { WakeUpNotice } from "./WakeUpNotice";

export function FullPageLoader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4">
      <LogoMark className="mb-5 h-12 w-12" />
      <Spinner className="h-7 w-7" />
      <WakeUpNotice />
    </div>
  );
}
