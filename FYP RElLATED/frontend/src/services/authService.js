import API from "./api"; // Axios instance with JWT attached

export const signup = (data) => API.post("/signup", data);
export const login = (data) => API.post("/login", data);

// Profile-related APIs
export const getProfile = () => API.get("/profile");
export const updateProfile = (data) => API.put("/profile", data);
export const updatePassword = (data) => API.put("/profile/password", data);
export const uploadProfileImage = (formData) =>
  API.post("/profile/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
