import { Link } from "react-router";
import { tokenize, type Token } from "../lib/tokens";

const linkClass = "text-brand-600 underline-offset-2 hover:underline";

/**
 * User-written text with line breaks kept, and http(s) links, @mentions and #hashtags made
 * clickable. Rendered as React nodes, never parsed as HTML, so user content stays inert.
 */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`break-words whitespace-pre-line ${className}`}>
      {tokenize(text).map((token, index) => <TokenNode key={index} token={token} />)}
    </p>
  );
}

function TokenNode({ token }: { token: Token }) {
  switch (token.kind) {
    case "link":
      return <a href={token.href} target="_blank" rel="noopener noreferrer nofollow ugc" className={linkClass}>{token.value}</a>;
    case "mention":
      return <Link to={`/profile/${token.username}`} className={`font-medium ${linkClass}`}>{token.value}</Link>;
    case "hashtag":
      return <Link to={`/tags/${encodeURIComponent(token.tag)}`} className={linkClass}>{token.value}</Link>;
    default:
      return <>{token.value}</>;
  }
}
