
const apiUrl = import.meta.env.VITE_API_URL || "https://keystone-backend-afjc.onrender.com/api";

// VITE_API_URL includes /api; image URLs use the backend origin only.
export const backendOrigin = apiUrl.replace(/\/api\/?$/, "");

export const backendUrl = (path = "") => {
  if (!path) return backendOrigin;

  if (/^https?:\/\//i.test(path) || path.startsWith("blob:")) {
    return path;
  }

  return `${backendOrigin}${path.startsWith("/") ? "" : "/"}${path}`;
};

