import { Route, Routes, BrowserRouter } from "react-router-dom";
import { useAuthContext } from "./contexts/auth";
import Profile from "./pages/profile/profile";
import SignIn from "./pages/signIn/signIn";
import SignUp from "./pages/signUp/signUp";
import Feed from "./pages/feed/feed";
import PostDetail from "./pages/postDetail/postDetail";

function Controller() {
  const { loggedStatus } = useAuthContext();

  /* useEffect(() => {
    const date = localStorage.getItem("loginDate");
    if (date === null) {
      localStorage.clear();
      sessionStorage.clear();
      setLoggedStatus(false);
    }

    const dateDiff = moment().diff(date, "hours");
    if (dateDiff >= 2) {
      localStorage.clear();
      sessionStorage.clear();
      setLoggedStatus(false);
    }
  }); */

  if (loggedStatus) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path={"/profile/:username"} element={<Profile />} />
          <Route path={"/feed"} element={<Feed />} />
          <Route path={"/post/:postId"} element={<PostDetail />} />
        </Routes>
      </BrowserRouter>
    );
  } else {
    return (
      <BrowserRouter>
        <Routes>
          <Route path={"/"} element={<SignIn />} />
          <Route path={"/sign-up"} element={<SignUp />} />
        </Routes>
      </BrowserRouter>
    );
  }
}

export default Controller;
