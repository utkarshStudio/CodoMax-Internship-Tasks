/*
  dashboard.js
  ------------
  Auth-gated page. Fetches the logged-in user's posts from
  /api/posts/mine and renders them in a table with edit/delete.
*/

function isThisMonth(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function rowHtml(post) {
  return `
    <tr data-post-id="${post.id}">
      <td>${escapeHtml(post.title)}</td>
      <td>${formatDate(post.createdAt)}</td>
      <td>${formatDate(post.updatedAt)}</td>
      <td>
        <div class="row-actions">
          <a class="btn btn-outline" style="padding:6px 12px;font-size:0.85rem;" href="create-blog.html?edit=${post.id}">Edit</a>
          <button class="btn btn-danger" data-delete="${post.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

async function renderDashboard() {
  const user = await requireAuth();
  if (!user) return; // requireAuth already redirected to login

  document.getElementById("welcomeMsg").textContent = `Welcome back, ${user.name.split(" ")[0]}`;

  const table = document.getElementById("postsTable");
  const tbody = document.getElementById("postsTableBody");
  const emptyState = document.getElementById("emptyDash");

  let myPosts = [];
  try {
    const res = await Api.getMyPosts();
    myPosts = res.posts;
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4">Couldn't load your posts: ${escapeHtml(err.message)}</td></tr>`;
    return;
  }

  document.getElementById("statTotal").textContent = myPosts.length;
  document.getElementById("statThisMonth").textContent =
    myPosts.filter((p) => isThisMonth(p.createdAt)).length;

  if (myPosts.length === 0) {
    table.style.display = "none";
    emptyState.style.display = "block";
    return;
  }

  table.style.display = "";
  emptyState.style.display = "none";
  tbody.innerHTML = myPosts.map(rowHtml).join("");

  tbody.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-delete");
      const confirmed = window.confirm("Delete this post? This can't be undone.");
      if (!confirmed) return;

      btn.disabled = true;
      try {
        await Api.deletePost(id);
        renderDashboard();
      } catch (err) {
        alert("Couldn't delete that post: " + err.message);
        btn.disabled = false;
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", renderDashboard);
