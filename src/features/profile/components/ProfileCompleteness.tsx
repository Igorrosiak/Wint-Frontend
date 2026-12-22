import { Link } from "react-router";
import type { UserAccount, UserProfile } from "../../../shared/api/types";
import type { Completeness } from "../completeness";
import { useProfileCompleteness } from "../useProfileCompleteness";

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div role="progressbar" aria-label="Perfil completo" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-brand-100">
      <div className="h-full rounded-full bg-brand-500 transition-[width] duration-500" style={{ width: `${percent}%` }} />
    </div>
  );
}

const missing = (completeness: Completeness) => completeness.items.filter((item) => !item.done);

/** Beside the owner's profile: the score and everything still missing, each linked to its section. */
export function ProfileCompleteness({ profile }: { profile: UserProfile }) {
  const completeness = useProfileCompleteness(profile);
  if (!completeness || completeness.percent === 100) return null;

  return (
    <section aria-label="Complete seu perfil" className="rounded-[20px] bg-white px-6 py-6">
      <h2 className="mb-1 text-lg font-extrabold">Seu perfil está {completeness.percent}% completo</h2>
      <p className="mb-3 text-sm text-gray-600">Só você vê isto</p>
      <ProgressBar percent={completeness.percent} />
      <ul className="mt-4 flex flex-col gap-3">
        {missing(completeness).map((item) => (
          <li key={item.id} className="leading-snug">
            <a href={`#${item.anchor}`} className="font-semibold text-brand-900 underline">{item.label}</a>
            <span className="block text-sm text-gray-600">{item.hint}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Beside the feed: the score and the most valuable next step. */
export function ProfileCompletenessCard({ user }: { user: UserAccount }) {
  const completeness = useProfileCompleteness(user);
  if (!completeness || completeness.percent === 100) return null;
  const [next] = missing(completeness);

  return (
    <section aria-label="Complete seu perfil" className="rounded-[20px] bg-white px-6 py-6">
      <p className="mb-3 text-lg font-extrabold">Seu perfil está {completeness.percent}% completo</p>
      <ProgressBar percent={completeness.percent} />
      {next && (
        <p className="mt-4 text-sm text-gray-600">
          Próximo passo:{" "}
          <Link to={`/profile/${user.username}#${next.anchor}`} className="font-semibold text-brand-900 underline">
            {next.label}
          </Link>
        </p>
      )}
    </section>
  );
}
