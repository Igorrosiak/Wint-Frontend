import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { UserResponse } from "../../types/user";
import getUserByUsername from "../../services/user/getUserByUsername";
import logoWint from "../../assets/wintLogo.svg";
import followUser from "../../services/follow/followUser";
import unfollowUser from "../../services/follow/unfollowUser";
import getFollowing from "../../services/follow/getFollowing";
import { useUserContext } from "../../contexts/user";

import Header from "../../components/header/header";
import HeroBanner from "../../components/profile/heroBanner/heroBanner";
import Skills from "../../components/profile/skills/skills";
import Curriculum from "../../components/profile/curriculum/curriculum";
import Works from "../../components/profile/works/works";
import Blog from "../../components/profile/blogs/blogs";
import Posts from "../../components/profile/posts/posts";
import Recommendations from "../../components/profile/recommendations/recommendations";
import Footer from "../../components/footer/footer";

const Profile = () => {
  const { user: currentUser, setProfileUserId } = useUserContext();
  const searchedProfile = useParams().username;
  const [user, setUser] = useState<UserResponse>();
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [followingLoading, setFollowingLoading] = useState<boolean>(false);

  const handleGetUserByUsername = useCallback(async () => {
    if (searchedProfile) {
      const userResponse = await getUserByUsername(searchedProfile);
      setUser(userResponse);
      setProfileUserId(userResponse?.id);
    }
  }, [searchedProfile, setProfileUserId]);

  const handleGetFollowingStatus = useCallback(async (profileUserId: string) => {
    const followingUsers = await getFollowing();
    setIsFollowing(followingUsers.includes(profileUserId));
  }, []);

  const handleFollowToggle = async () => {
    if (!user?.id) {
      return;
    }

    setFollowingLoading(true);
    if (isFollowing) {
      await unfollowUser(user.id);
      setIsFollowing(false);
    } else {
      await followUser(user.id);
      setIsFollowing(true);
    }
    setFollowingLoading(false);
  };
  
  useEffect(() => {
    if (searchedProfile) {
      void handleGetUserByUsername();
    }
  }, [searchedProfile, handleGetUserByUsername]);

  useEffect(() => {
    if (user?.id) {
      void handleGetFollowingStatus(user.id);
    }
  }, [user?.id, handleGetFollowingStatus]);

  const isOwnProfile = currentUser?.id === user?.id;

  return (
    <>
      {user && user ? (
        <>
          <Header />
          {!isOwnProfile && (
            <section className="w-[80%] mx-auto mt-6 flex justify-end max-[300px]:w-[90%]">
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-[#2C1586] text-white disabled:opacity-70"
                disabled={followingLoading}
                onClick={() => void handleFollowToggle()}
              >
                {followingLoading ? "Salvando..." : isFollowing ? "Unfollow" : "Follow"}
              </button>
            </section>
          )}
          <HeroBanner
            name={user.name}
            presentation={user.presentation}
            linkedinLink={user.linkedinLink}
            githubLink={user.githubLink}
            instagramLink={user.instagramLink}
            facebookLink={user.facebookLink}
            twitterLink={user.twitterLink}
          />
          <Skills id={user.id} />
          <Curriculum id={user.id} />
          <Works id={user.id} />
          <Blog id={user.id} />
          <Posts userId={user.id} isOwner={isOwnProfile} />
          <Recommendations id={user.id} />
          <Footer
            linkedinLink={user.linkedinLink}
            githubLink={user.githubLink}
            instagramLink={user.instagramLink}
            facebookLink={user.facebookLink}
            twitterLink={user.twitterLink}
          />
        </>
      ) : (
        <section className="h-[100vh] pt-[15vh] flex flex-col justify-start items-center">
          <img src={logoWint} alt="Wint Logo" className="w-[300px]" />
          <h1 className="pt-20 text-4xl text-[#2C1586] font-bold">Desculpe</h1>
          <h1 className="pt-3 px-7 text-2xl text-[#4c3c8d] text-center">
            Ocorreu um erro ao procurar o usuário. <br /> Verifique o username
            na barra de pesquisa e recarregue a página.
          </h1>
        </section>
      )}
    </>
  );
};

export default Profile;
