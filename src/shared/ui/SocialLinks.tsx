import { BsFacebook, BsGithub, BsInstagram, BsLinkedin, BsTwitterX } from "react-icons/bs";
import type { SocialLinks as Links } from "../api/types";

const networks = [
  { key: "linkedin", label: "LinkedIn", Icon: BsLinkedin },
  { key: "github", label: "GitHub", Icon: BsGithub },
  { key: "instagram", label: "Instagram", Icon: BsInstagram },
  { key: "facebook", label: "Facebook", Icon: BsFacebook },
  { key: "twitter", label: "X (Twitter)", Icon: BsTwitterX },
] as const;

export function SocialLinks({ links, size = 28 }: { links: Links; size?: number }) {
  return (
    <ul className="flex gap-4 text-brand-600">
      {networks.map(({ key, label, Icon }) => {
        const href = links[key];
        return href ? (
          <li key={key}>
            <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-brand-900">
              <Icon size={size} />
            </a>
          </li>
        ) : null;
      })}
    </ul>
  );
}
