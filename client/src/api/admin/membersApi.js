import axiosClient from "../axiosClient";

export const adminMembersApi = {
  list: (params) =>
    axiosClient.get("/admin/members", { params }).then((res) => res.data),
  getById: (id) =>
    axiosClient.get(`/admin/members/${id}`).then((res) => res.data),
  create: (payload) =>
    axiosClient.post("/admin/members", payload).then((res) => res.data),
  update: (id, payload) =>
    axiosClient.put(`/admin/members/${id}`, payload).then((res) => res.data),
  setStatus: (id, isActive) =>
    axiosClient
      .put(`/admin/members/${id}/status`, { isActive })
      .then((res) => res.data),
};
