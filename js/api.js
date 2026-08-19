/*
  api.js
  ------
  Talks to the real Express backend (server/) instead of faking
  everything in localStorage. The only thing still kept in the
  browser is the JWT token + basic user info, so the navbar and
  page guards don't need a round trip just to check login state.

  Change API_BASE_URL if the backend isn't running on localhost:5000.
*/

const API_BASE_URL = "http://localhost:5000/api";

const SESSION_KEY = "inkwell_session"; // { token, user: {id, name, email} }

const Session = {
  get() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  set(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  },
  clear() {
    localStorage.removeItem(SESSION_KEY);
  },
  token() {
    const s = this.get();
    return s ? s.token : null;
  },
  user() {
    const s = this.get();
    return s ? s.user : null;
  },
};

// Wraps fetch: adds JSON headers, attaches the auth token if present,
// and throws a normal Error with the server's message on failure so
// callers can just try/catch instead of checking res.ok everywhere.
async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = Session.token();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new Error(
      "Can't reach the server. Make sure the backend is running (npm start in /server)."
    );
  }

  // 204 No Content — nothing to parse
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

const Api = {
  register(name, email, password) {
    return apiRequest("/auth/register", { method: "POST", body: { name, email, password } });
  },

  login(email, password) {
    return apiRequest("/auth/login", { method: "POST", body: { email, password } });
  },

  me() {
    return apiRequest("/auth/me", { auth: true });
  },

  getPosts() {
    return apiRequest("/posts");
  },

  getMyPosts() {
    return apiRequest("/posts/mine", { auth: true });
  },

  getPost(id) {
    return apiRequest(`/posts/${id}`);
  },

  createPost(title, content) {
    return apiRequest("/posts", { method: "POST", auth: true, body: { title, content } });
  },

  updatePost(id, title, content) {
    return apiRequest(`/posts/${id}`, { method: "PUT", auth: true, body: { title, content } });
  },

  deletePost(id) {
    return apiRequest(`/posts/${id}`, { method: "DELETE", auth: true });
  },
};
