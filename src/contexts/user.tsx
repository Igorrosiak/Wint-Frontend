import React, {
  FC,
  PropsWithChildren,
  SetStateAction,
  createContext,
  useContext,
  useState,
} from "react";
import { UserResponse } from "../types/user";

interface PropsWithReactNode {
  children?: React.ReactNode;
}

interface UserContextData {
  user?: UserResponse;
  setUser: React.Dispatch<SetStateAction<UserResponse | undefined>>;
  profileUserId?: string;
  setProfileUserId: React.Dispatch<SetStateAction<string | undefined>>;
}

export const UserContext = createContext({} as UserContextData);

export const useUserContext = () => {
  return useContext(UserContext);
};

export const UserProvider: FC<PropsWithChildren<PropsWithReactNode>> = ({
  children,
}) => {
  const [user, setUser] = useState<UserResponse | undefined>(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      return undefined;
    }

    try {
      return JSON.parse(storedUser) as UserResponse;
    } catch {
      return undefined;
    }
  });
  const [profileUserId, setProfileUserId] = useState<string>();

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        profileUserId,
        setProfileUserId,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
