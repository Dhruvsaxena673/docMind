import { Spinner } from "./ui/Spinner";
import { WakeUpNotice } from "./WakeUpNotice";

export function FullPageLoader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4">
      <Spinner className="h-8 w-8" />
      <WakeUpNotice />
    </div>
  );
}