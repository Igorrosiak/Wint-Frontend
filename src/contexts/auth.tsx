import React, {
  FC,
  PropsWithChildren,
  SetStateAction,
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
} from "react";
import getAccessToken from "../services/auth/getAccessToken";
import Swal from "sweetalert2";

interface PropsWithReactNode {
  children?: React.ReactNode;
}

interface AuthContextData {
  loggedStatus?: boolean;
  setLoggedStatus: React.Dispatch<SetStateAction<boolean>>;
  accessToken?: string;
  setAccessToken: React.Dispatch<SetStateAction<string | undefined>>;
  refreshToken: null | string;
  setRefreshToken: React.Dispatch<SetStateAction<null | string>>;
}

export const AuthContext = createContext({} as AuthContextData);

export const useAuthContext = () => {
  return useContext(AuthContext);
};

export const AuthProvider: FC<PropsWithChildren<PropsWithReactNode>> = ({
  children,
}) => {
  const status = localStorage.getItem("loggedStatus");
  const [loggedStatus, setLoggedStatus] = useState<boolean>(!!status);
  const [accessToken, setAccessToken] = useState<string>();
  const [refreshToken, setRefreshToken] = useState<null | string>(
    localStorage.getItem("refreshToken")
  );

  const handleGetAccessToken = useCallback(async () => {
    if (!accessToken && refreshToken) {
      const tokenResponse = await getAccessToken(refreshToken);
      if (tokenResponse?.accessToken) {
        setAccessToken(tokenResponse.accessToken);
      }
    } else if (!accessToken && !refreshToken && loggedStatus) {
      localStorage.clear();
      Swal.fire(
        "Token Expirou",
        "Seu token foi expirado, será necessário fazer login novamente.",
        "warning"
      );
      setLoggedStatus(false);
      setTimeout(() => window.location.assign("/"), 3000);
    }
  }, [accessToken, refreshToken, loggedStatus]);

  useEffect(() => {
    void handleGetAccessToken();
  }, [handleGetAccessToken]);

  return (
    <AuthContext.Provider
      value={{
        loggedStatus,
        setLoggedStatus,
        accessToken,
        setAccessToken,
        refreshToken,
        setRefreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
