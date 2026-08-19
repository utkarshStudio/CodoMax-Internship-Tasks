/*
  home.js
  -------
  Renders the post grid on the landing page by fetching from the
  real backend now instead of reading localStorage directly.
*/

function excerptOf(text, maxLen) {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trim() + "…";
}

function postCardHtml(post) {
  const initials = post.authorName ? post.authorName.slice(0, 2).toUpperCase() : "?";
  return `
    <article class="blog-card">
      <div class="blog-card__cover">${escapeHtml(initials)}</div>
      <div class="blog-card__body">
        <div class="blog-card__meta">
          ${escapeHtml(post.authorName)} &middot; ${formatDate(post.createdAt)}
        </div>
        <h3 class="blog-card__title">${escapeHtml(post.title)}</h3>
        <p class="blog-card__excerpt">${escapeHtml(excerptOf(post.content, 110))}</p>
      </div>
    </article>
  `;
}

async function renderPosts() {
  const grid = document.getElementById("postGrid");

  try {
    const { posts } = await Api.getPosts();

    if (posts.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          No posts yet. <a href="register.html">Sign up</a> and be the first to write one.
        </div>
      `;
      return;
    }

    grid.innerHTML = posts.map(postCardHtml).join("");
  } catch (err) {
    grid.innerHTML = `
      <div class="empty-state">
        Couldn't load posts right now. ${escapeHtml(err.message)}
      </div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", renderPosts);
