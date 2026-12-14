import axiosClient from "./axiosClient";

export const membershipPlansApi = {
  getAll: () => axiosClient.get("/membership-plans").then((res) => res.data),

  getById: (id) =>
    axiosClient.get(`/membership-plans/${id}`).then((res) => res.data),
};
