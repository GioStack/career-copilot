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
        <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-3">
          <span className="text-sm font-semibold tracking-tight text-ink">Career Copilot</span>
          {isPending && (
            <p className="flex items-center gap-2 text-xs text-ink-2">
              <span className="size-2 rounded-full bg-ink-3" />
              Connecting to the server...
            </p>
          )}
          {isError && (
            <p className="flex items-center gap-2 text-xs text-ink-2">
              <span className="size-2 rounded-full bg-error" />
              Server: unreachable. Is just dev running?
            </p>
          )}
          {!isPending && !isError && (
            <p className="flex items-center gap-2 text-xs text-ink-2">
              <span className="size-2 rounded-full bg-accent" />
              Server: connected
            </p>
          )}
        </header>
        <ProfilePage />
      </div>
    </div>
  );
}
