import { api } from "../../config/axios";

interface GetAccessTokenResponse {
  accessToken: string;
}

export default function getAccessToken(refreshToken: string): Promise<GetAccessTokenResponse> {
  return api.get(`auth/${refreshToken}`).then(
    (response) => {
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
