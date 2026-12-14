import axiosClient from "./axiosClient";

export const membershipsApi = {
  getMine: () => axiosClient.get("/memberships/mine").then((res) => res.data),
  purchase: (payload) =>
    axiosClient.post("/memberships/purchase", payload).then((res) => res.data),
};
