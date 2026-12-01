import { useQuery } from "@tanstack/react-query";
import { health } from "./client";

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
    <main>
      <h1>Career Copilot</h1>
      {isPending && <p>Checking the API...</p>}
      {isError && <p>API: unreachable. Is just dev running?</p>}
      {!isPending && !isError && <p>API: ok</p>}
    </main>
  );
}
