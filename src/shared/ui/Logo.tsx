import logo from "../../assets/wintLogo.svg";

export function Logo({ className = "h-10" }: { className?: string }) {
  return <img src={logo} alt="Wint" className={className} />;
}
