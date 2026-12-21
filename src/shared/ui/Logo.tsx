import logo from "../../assets/wint-wordmark.webp";

export function Logo({ className = "h-10" }: { className?: string }) {
  return <img src={logo} alt="Wint" className={className} />;
}
