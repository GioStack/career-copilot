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
  const serverStatus = isPending ? "connecting" : isError ? "unreachable" : "connected";

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar serverStatus={serverStatus} />
      <div className="flex-1">
        <ProfilePage />
      </div>
    </div>
  );
}
