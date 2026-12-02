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
    <main className="grid min-h-screen place-items-center bg-stone-100 p-6">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Career Copilot</h1>
        {isPending && (
          <p className="mt-3 flex items-center gap-2 text-sm text-zinc-500">
            <span className="size-2 rounded-full bg-zinc-300" />
            Checking the API...
          </p>
        )}
        {isError && (
          <p className="mt-3 flex items-center gap-2 text-sm text-zinc-600">
            <span className="size-2 rounded-full bg-red-500" />
            API: unreachable. Is just dev running?
          </p>
        )}
        {!isPending && !isError && (
          <p className="mt-3 flex items-center gap-2 text-sm text-zinc-600">
            <span className="size-2 rounded-full bg-green-500" />
            API: ok
          </p>
        )}
      </div>
    </main>
  );
}
