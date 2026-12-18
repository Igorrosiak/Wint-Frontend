import { useState } from "react";
import { BiMenu } from "react-icons/bi";
import { MdOutlineDarkMode } from "react-icons/md";
import { TbUserSearch } from "react-icons/tb";
import logoWint from "../../assets/wintLogo.svg";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  return (
    <header className="w-full">
      <nav className="navbar h-[10vh] pt-5 flex justify-around items-center">
        <aside className="w-3/12">
          <img
            src={logoWint}
            alt="Wint Logotype"
            className="h-full m-auto cursor-pointer"
            onClick={() => window.location.assign("/#")}
          />
        </aside>
        <ul className="hidden lg:flex justify-center w-6/12 gap-14 font-semibold">
          <li>
            <a href="#skills">Skills</a>
          </li>
          <li>
            <a href="#curriculum">Portfolios</a>
          </li>
          <li>
            <a href="#works">Experiências</a>
          </li>
          <li>
            <a href="#blogs">Blog</a>
          </li>
          <li>
            <a href="#posts">Posts</a>
          </li>
          <li>
            <a href="#recommendations">Recomendações</a>
          </li>
        </ul>
        <aside className="lg:w-3/12 flex justify-center items-center gap-4">
          <MdOutlineDarkMode size={25} className="cursor-pointer" />
          <div className="px-4 py-2 border-2 border-gray-400 rounded-xl cursor-pointer">
            <TbUserSearch size={25} />
          </div>
          <button
            type="button"
            className="px-3 py-2 border-2 border-gray-400 rounded-xl text-sm"
            onClick={() => window.location.assign("/feed")}
          >
            Feed
          </button>
          <BiMenu
            size={30}
            className="block lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          />
        </aside>
      </nav>
      {menuOpen && (
        <ul className="w-full flex flex-col justify-center items-center gap-3 text-xl font-semibold">
          <li>
            <a href="#skills">Skills</a>
          </li>
          <li>
            <a href="#curriculum">Portfolios</a>
          </li>
          <li>
            <a href="#works">Experiências</a>
          </li>
          <li>
            <a href="#blogs">Blog</a>
          </li>
          <li>
            <a href="#posts">Posts</a>
          </li>
          <li>
            <a href="#recommendations">Recomendações</a>
          </li>
        </ul>
      )}
    </header>
  );
};

export default Header;
