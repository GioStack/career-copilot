import { useQuery } from "@tanstack/react-query";
import { health } from "./client";
import Sidebar from "./layout/Sidebar";
import ProfilePage from "./vault/profile/ProfilePage";

export default function App() {
  const { isPending, isError } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data } = await health({ throwOnError: true });
      return data;
    },
    retry: false,
  });

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar />
      <div className="flex-1">
        <div className="fixed right-5 bottom-4">
          {isPending && (
            <p className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-2 shadow-sm">
              <span className="size-2 rounded-full bg-ink-3" />
              Connecting to the server...
            </p>
          )}
          {isError && (
            <p className="flex items-center gap-2 rounded-full border border-error/30 bg-error-soft px-3 py-1.5 text-xs font-semibold text-error shadow-sm">
              <span className="size-2 rounded-full bg-error" />
              Server: unreachable. Is just dev running?
            </p>
          )}
          {!isPending && !isError && (
            <p className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent shadow-sm">
              <span className="size-2 rounded-full bg-accent" />
              Server: connected
            </p>
          )}
        </div>
        <ProfilePage />
      </div>
    </div>
  );
}
