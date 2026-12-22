import { FaChevronLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router";
import { formatDate } from "../../shared/lib/format";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { safeImageSrc } from "../../shared/lib/safeUrl";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useBlogPost } from "./api";

/** Two hundred words a minute, rounded up: the usual estimate. */
const readingMinutes = (text: string) => Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 200));

/** A page for reading: white, one narrow column, the header the only dark part. */
export function BlogPostPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: post, isPending, error } = useBlogPost(id);
  usePageTitle(post?.title);
  const image = safeImageSrc(post?.image ?? null);

  return (
    <>
      <div aria-hidden="true" className="relative -mt-(--header-h) h-(--header-h) bg-brand-900" />
      <main className="bg-white">
        <div className="mx-auto max-w-[720px] px-6 pt-8 pb-18 sm:pt-12">
          <button type="button" onClick={() => void navigate(-1)}
            className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-gray-600 hover:text-gray-900">
            <FaChevronLeft aria-hidden="true" className="text-sm" /> Voltar
          </button>
          <StatusMessage loading={isPending} error={error} />
          {post && (
            <article className="mt-6">
              <p className="font-bold text-brand-500">Artigo</p>
              <h1 className="mt-3 text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-extrabold tracking-tight text-balance">{post.title}</h1>
              <p className="mt-4 text-xl text-gray-600 sm:text-[1.3125rem]">{post.description}</p>
              <p className="mt-7 border-y border-gray-200 py-4 text-sm text-gray-600">
                {formatDate(post.publishedAt)} · {readingMinutes(post.content)} min de leitura
              </p>
              {image && <img src={image} alt="" className="mt-8 max-h-[420px] w-full rounded-[20px] object-cover" />}
              <div className="mt-9 text-lg leading-[1.75] whitespace-pre-wrap sm:text-xl">{post.content}</div>
            </article>
          )}
        </div>
      </main>
    </>
  );
}
