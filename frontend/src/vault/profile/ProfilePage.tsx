import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode, SubmitEvent } from "react";
import { getProfile, type Profile, type ProfileRead, putProfile } from "../../client";
import CompletenessCard from "./CompletenessCard";
import NextStepsCard from "./NextStepsCard";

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

  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: async (profile: Profile) => {
      const { data } = await putProfile({ body: profile, throwOnError: true });
      return data;
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(["profile"], saved);
    },
  });

  return (
    <main className="p-9">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Profile</h1>
        <p className="mt-1 text-sm text-ink-2">
          The details at the top of every CV. Write them once, the copilot adapts the wording for
          each job.
        </p>
        <div className="mt-6 grid grid-cols-[1fr_320px] items-start gap-5">
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            {isPending && (
              <>
                <p className="mt-1 text-sm text-ink-2">Loading your profile...</p>
                <ProfileSkeleton />
              </>
            )}
            {isError && data === undefined && (
              <p className="mt-4 rounded-xl bg-error-soft px-4 py-3 text-sm font-medium text-error">
                Could not load your profile.
              </p>
            )}
            {data === null && (
              <p className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent">
                No profile yet
              </p>
            )}
            {save.isSuccess && (
              <p className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent">
                Saved just now
              </p>
            )}
            {save.isError && (
              <p className="mt-4 rounded-xl bg-error-soft px-4 py-3 text-sm font-medium text-error">
                Could not save your profile.
              </p>
            )}
            {data !== undefined && (
              <ProfileForm profile={data} onSave={save.mutate} isSaving={save.isPending} />
            )}
          </section>
          {data !== undefined && (
            <div className="flex flex-col gap-5">
              <CompletenessCard profile={data} />
              <NextStepsCard profile={data} />
            </div>
          )}
        </div>
      </div>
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

// Turns the form into the body of PUT /api/profile.
// Empty optional fields become null, because the backend expects null, not "".
function readForm(form: HTMLFormElement): Profile {
  const values = new FormData(form);
  const required = (name: string) => String(values.get(name) ?? "");
  const optional = (name: string) => {
    const value = String(values.get(name) ?? "");
    return value === "" ? null : value;
  };

  return {
    full_name: required("full_name"),
    headline: required("headline"),
    email: required("email"),
    phone: optional("phone"),
    location: optional("location"),
    birth_date: optional("birth_date"),
    about: optional("about"),
    linkedin_url: optional("linkedin_url"),
    github_url: optional("github_url"),
    portfolio_url: optional("portfolio_url"),
  };
}

type ProfileFormProps = {
  profile: ProfileRead | null;
  onSave: (profile: Profile) => void;
  isSaving: boolean;
};

function ProfileForm({ profile, onSave, isSaving }: ProfileFormProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(readForm(event.currentTarget));
  }

  return (
    <form
      aria-label="Profile"
      onSubmit={handleSubmit}
      className="mt-6 flex flex-col gap-6 first:mt-0"
    >
      <FormSection title="Identity" description="How you introduce yourself.">
        <Field label="Full name" name="full_name" value={profile?.full_name} />
        <Field label="Headline" name="headline" value={profile?.headline} />
        <Field label="Location" name="location" value={profile?.location} />
        <Field label="Birth date" name="birth_date" type="date" value={profile?.birth_date} />
      </FormSection>

      <FormSection title="Contact" description="Where recruiters can reach you.">
        <Field label="Email" name="email" type="email" value={profile?.email} />
        <Field label="Phone" name="phone" type="tel" value={profile?.phone} />
      </FormSection>
      <FormSection title="Links" description="Your profiles and your work." columns={3}>
        <Field label="LinkedIn URL" name="linkedin_url" type="url" value={profile?.linkedin_url} />
        <Field label="GitHub URL" name="github_url" type="url" value={profile?.github_url} />
        <Field
          label="Portfolio URL"
          name="portfolio_url"
          type="url"
          value={profile?.portfolio_url}
        />
      </FormSection>
      <FormSection title="About">
        <div className="col-span-2 flex flex-col gap-1.5">
          <label htmlFor="about" className="sr-only">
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
      </FormSection>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

type FormSectionProps = {
  title: string;
  description?: string;
  columns?: 2 | 3;
  children: ReactNode;
};

// A titled group of fields, with a line above it except for the first one.
function FormSection({ title, description, columns = 2, children }: FormSectionProps) {
  return (
    <div className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {description && <p className="text-xs text-ink-3">{description}</p>}
      <div className={`mt-3 grid gap-x-4 gap-y-3 ${columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {children}
      </div>
    </div>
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
