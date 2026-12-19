import { Link } from "react-router";
import type { UserAccount, UserProfile } from "../../../shared/api/types";
import type { Completeness } from "../completeness";
import { useProfileCompleteness } from "../useProfileCompleteness";

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div role="progressbar" aria-label="Perfil completo" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-gray-200">
      <div className="h-full rounded-full bg-brand-600 transition-[width] duration-500" style={{ width: `${percent}%` }} />
    </div>
  );
}

const missing = (completeness: Completeness) => completeness.items.filter((item) => !item.done);

/** On the owner's profile page: everything still missing, each linked to its section. */
export function ProfileCompleteness({ profile }: { profile: UserProfile }) {
  const completeness = useProfileCompleteness(profile);
  if (!completeness || completeness.percent === 100) return null;

  return (
    <section aria-label="Complete seu perfil" className="mx-auto mt-8 w-[90%] max-w-6xl rounded-xl border border-brand-100 bg-white p-6 shadow-sm">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">Seu perfil está {completeness.percent}% completo</h2>
        <span className="text-sm text-gray-500">Só você vê isto</span>
      </div>
      <ProgressBar percent={completeness.percent} />
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {missing(completeness).map((item) => (
          <li key={item.id}>
            <a href={`#${item.anchor}`} className="block h-full rounded-lg border border-gray-200 p-3 hover:border-brand-300 hover:bg-brand-50">
              <span className="font-medium text-brand-700">+ {item.label}</span>
              <span className="mt-0.5 block text-sm text-gray-600">{item.hint}</span>
            </a>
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
    <section aria-label="Complete seu perfil" className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="mb-2 font-semibold">Seu perfil está {completeness.percent}% completo</p>
      <ProgressBar percent={completeness.percent} />
      {next && (
        <p className="mt-3 text-sm text-gray-600">
          Próximo passo:{" "}
          <Link to={`/profile/${user.username}#${next.anchor}`} className="font-medium text-brand-700 hover:underline">
            {next.label}
          </Link>
        </p>
      )}
    </section>
  );
}
