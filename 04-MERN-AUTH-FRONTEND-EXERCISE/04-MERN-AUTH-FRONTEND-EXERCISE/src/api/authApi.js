import axiosClient from "./axiosClient";

// Pages never call axios directly; they use these four functions.

export async function registerApi({ name, email, password, age }) {
  const res = await axiosClient.post("/auth/register", { name, email, password, age });
  return res.data;
}

export async function loginApi({ email, password }) {
  const res = await axiosClient.post("/auth/login", { email, password });
  return res.data;
}

// `silent401` = the first session check: a 401 just means "guest", not an error.
export async function meApi({ silent401 = false } = {}) {
  const res = await axiosClient.get("/auth/me", { skipAuthInterceptor: silent401 });
  return res.data;
}

export async function logoutApi() {
  const res = await axiosClient.post("/auth/logout");
  return res.data;
}
