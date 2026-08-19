/*
  create-blog.js
  --------------
  Handles both "new post" and "edit post" against the real API.
  If there's an ?edit=<id> in the URL we fetch that post, check
  the current user actually owns it, and pre-fill the form.
*/

function getEditId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("edit");
}

function toggleFieldError(id, hasError) {
  document.getElementById(id).classList.toggle("has-error", hasError);
}

function showAlert(message) {
  const box = document.getElementById("editorAlert");
  box.textContent = message;
  box.classList.add("show");
}

let editingPostId = null;

async function initForm() {
  const user = await requireAuth();
  if (!user) return;

  editingPostId = getEditId();
  if (!editingPostId) return;

  document.getElementById("editorHeading").textContent = "Edit post";
  document.getElementById("submitBtn").textContent = "Save changes";

  try {
    const { post } = await Api.getPost(editingPostId);

    if (post.authorId !== user.id) {
      window.location.href = "dashboard.html";
      return;
    }

    document.getElementById("title").value = post.title;
    document.getElementById("content").value = post.content;
  } catch (err) {
    window.location.href = "dashboard.html";
  }
}

document.getElementById("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  document.getElementById("editorAlert").classList.remove("show");

  const title = document.getElementById("title").value.trim();
  const content = document.getElementById("content").value.trim();
  const submitBtn = document.getElementById("submitBtn");

  let valid = true;

  toggleFieldError("titleField", title.length === 0);
  if (title.length === 0) valid = false;

  toggleFieldError("contentField", content.length < 10);
  if (content.length < 10) valid = false;

  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving…";

  try {
    if (editingPostId) {
      await Api.updatePost(editingPostId, title, content);
    } else {
      await Api.createPost(title, content);
    }
    window.location.href = "dashboard.html";
  } catch (err) {
    showAlert(err.message);
    submitBtn.disabled = false;
    submitBtn.textContent = editingPostId ? "Save changes" : "Publish";
  }
});

document.addEventListener("DOMContentLoaded", initForm);
