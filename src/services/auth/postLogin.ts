import { api } from "../../config/axios";
import { RequestAuth, ResponseAuth } from "../../types/auth";

export default function postLogin(body: RequestAuth): Promise<ResponseAuth> {
  return api.post(`auth/`, body).then(
    (response) => {
      api.interceptors.request.use(
        (config) => {
          if (response.data.accessToken) {
            config.headers.Authorization = `Bearer ${response.data.accessToken}`;
          }
          console.log(config)
          return config;
        },
        (error) => Promise.reject(error)
      );
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
