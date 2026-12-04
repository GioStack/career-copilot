import { useQuery } from "@tanstack/react-query";
import { getProfile, type ProfileRead } from "../../client";

export default function ProfilePage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error, response } = await getProfile();
      if (response?.status === 404) {
        return null;
      }
      if (error) {
        throw error;
      }
      return data;
    },
    retry: false,
  });

  return (
    <main className="p-6">
      <section className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Profile</h1>
        {isPending && (
          <>
            <p className="mt-1 text-sm text-ink-2">Loading your profile...</p>
            <ProfileSkeleton />
          </>
        )}
        {isError && (
          <p className="mt-4 rounded-xl bg-error-soft px-4 py-3 text-sm font-medium text-error">
            Could not load your profile.
          </p>
        )}
        {data === null && (
          <p className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent">
            No profile yet
          </p>
        )}
        {data !== undefined && <ProfileForm profile={data} />}
      </section>
    </main>
  );
}

const SKELETON_FIELDS = ["full_name", "headline", "email", "phone", "location", "birth_date"];

function ProfileSkeleton() {
  return (
    <div aria-hidden="true" className="mt-6 grid animate-pulse grid-cols-2 gap-4">
      {SKELETON_FIELDS.map((name) => (
        <div key={name} className="flex flex-col gap-1.5">
          <div className="h-3 w-20 rounded bg-line" />
          <div className="h-10 rounded-lg bg-canvas" />
        </div>
      ))}
      <div className="col-span-2 flex flex-col gap-1.5">
        <div className="h-3 w-16 rounded bg-line" />
        <div className="h-20 rounded-lg bg-canvas" />
      </div>
    </div>
  );
}

type ProfileFormProps = {
  profile: ProfileRead | null;
};

function ProfileForm({ profile }: ProfileFormProps) {
  return (
    <form aria-label="Profile" className="mt-6 grid grid-cols-2 gap-4">
      <Field label="Full name" name="full_name" value={profile?.full_name} />
      <Field label="Headline" name="headline" value={profile?.headline} />
      <Field label="Email" name="email" type="email" value={profile?.email} />
      <Field label="Phone" name="phone" type="tel" value={profile?.phone} />
      <Field label="Location" name="location" value={profile?.location} />
      <Field label="Birth date" name="birth_date" type="date" value={profile?.birth_date} />
      <div className="col-span-2 flex flex-col gap-1.5">
        <label htmlFor="about" className="text-xs font-medium text-ink-2">
          About
        </label>
        <textarea
          id="about"
          name="about"
          rows={3}
          defaultValue={profile?.about ?? ""}
          className="rounded-lg border border-line bg-field px-3 py-2 text-sm text-ink"
        />
      </div>
      <Field label="LinkedIn URL" name="linkedin_url" type="url" value={profile?.linkedin_url} />
      <Field label="GitHub URL" name="github_url" type="url" value={profile?.github_url} />
      <Field label="Portfolio URL" name="portfolio_url" type="url" value={profile?.portfolio_url} />
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  value?: string | null;
};

function Field({ label, name, type = "text", value }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-medium text-ink-2">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={value ?? ""}
        className="h-10 rounded-lg border border-line bg-field px-3 text-sm text-ink"
      />
    </div>
  );
}
