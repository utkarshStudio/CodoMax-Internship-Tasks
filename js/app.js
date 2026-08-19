/*
  app.js
  ------
  Small shared behaviors every page needs: mobile nav toggle,
  updating the navbar depending on login state, and guard helpers
  pages can call at the top of their own scripts.

  Now backed by the real API (js/api.js) instead of the old
  localStorage-only Store — only the JWT + basic user info stay
  in localStorage, everything else is a network call.
*/

function initNavbar() {
  const toggle = document.querySelector(".navbar__toggle");
  const links = document.querySelector(".navbar__links");

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      links.classList.toggle("open");
    });
  }

  const user = Session.user();
  const authSlot = document.querySelector("[data-auth-slot]");
  if (!authSlot) return;

  if (user) {
    authSlot.innerHTML = `
      <a href="dashboard.html">Dashboard</a>
      <a href="#" id="logoutBtn">Logout</a>
    `;
    const logoutBtn = document.getElementById("logoutBtn");
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      Session.clear();
      window.location.href = "index.html";
    });
  } else {
    authSlot.innerHTML = `
      <a href="login.html">Login</a>
      <a href="register.html" class="btn btn-primary">Sign up</a>
    `;
  }
}

// Call this at the top of pages that require a logged-in user
// (dashboard, create-blog). Bounces to login if there's no session,
// or if the stored token turns out to be expired/invalid.
async function requireAuth() {
  const session = Session.get();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }

  try {
    await Api.me(); // validates the token against the server
    return session.user;
  } catch (err) {
    Session.clear();
    window.location.href = "login.html";
    return null;
  }
}

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", initNavbar);
