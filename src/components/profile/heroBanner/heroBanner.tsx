import {
  BsInstagram,
  BsGithub,
  BsTwitter,
  BsLinkedin,
  BsFacebook,
} from "react-icons/bs";
import profileImage from "../../../assets/profile-image.png";

interface HeroBannerProps {
  name: string;
  presentation?: string;
  linkedinLink?: string;
  githubLink?: string;
  instagramLink?: string;
  facebookLink?: string;
  twitterLink?: string;
}

const HeroBanner = ({
  name,
  presentation,
  linkedinLink,
  githubLink,
  instagramLink,
  facebookLink,
  twitterLink,
}: HeroBannerProps) => {
  return (
    <section className="h-[90vh] min-[768px]:pb-32 flex justify-center items-center max-[768px]:flex-col-reverse">
      <aside className="w-1/3 max-[768px]:w-[85vw] max-[768px]:text-center m-auto">
        <h1 className="my-4 text-5xl font-bold max-md:text-4xl">{name}</h1>
        <p className="py-4">
          {presentation
            ? presentation
            : "Seja bem-vindo ao meu perfil da Wint!"}
        </p>
        <section className="flex gap-4 text-[#4d3a99] max-[768px]:justify-center">
          {linkedinLink && (
            <BsLinkedin
              size={35}
              className="cursor-pointer hover:scale-110 transition-all"
              onClick={() => window.open(linkedinLink)}
            />
          )}
          {githubLink && (
            <BsGithub
              size={35}
              className="cursor-pointer hover:scale-110 transition-all"
              onClick={() => window.open(githubLink)}
            />
          )}
          {instagramLink && (
            <BsInstagram
              size={35}
              className="cursor-pointer hover:scale-110 transition-all"
              onClick={() => window.open(instagramLink)}
            />
          )}
          {facebookLink && (
            <BsFacebook
              size={35}
              className="cursor-pointer hover:scale-110 transition-all"
              onClick={() => window.open(facebookLink)}
            />
          )}
          {twitterLink && (
            <BsTwitter
              size={35}
              className="cursor-pointer hover:scale-110 transition-all"
              onClick={() => window.open(twitterLink)}
            />
          )}
        </section>
      </aside>
      <aside className="w-1/2 max-[768px]:w-full">
        <img
          src={profileImage}
          alt="Profile User"
          className="m-auto max-[768px]:w-[350px]"
        />
      </aside>
    </section>
  );
};

export default HeroBanner;
