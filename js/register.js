/*
  register.js
  -----------
  Validates the signup form, then calls /api/auth/register. On
  success the server already returns a token (auto-login), so we
  can skip the redundant trip back to the login page.
*/

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function toggleFieldError(id, hasError) {
  document.getElementById(id).classList.toggle("has-error", hasError);
}

function showAlert(message) {
  const box = document.getElementById("registerAlert");
  box.textContent = message;
  box.classList.add("show");
}

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  document.getElementById("registerAlert").classList.remove("show");

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirm = document.getElementById("confirm").value;
  const submitBtn = e.target.querySelector("button[type=submit]");

  let valid = true;

  toggleFieldError("nameField", name.length === 0);
  if (name.length === 0) valid = false;

  const emailOk = isValidEmail(email);
  toggleFieldError("emailField", !emailOk);
  if (!emailOk) valid = false;

  const passOk = password.length >= 6;
  toggleFieldError("passwordField", !passOk);
  if (!passOk) valid = false;

  const matchOk = password === confirm && confirm.length > 0;
  toggleFieldError("confirmField", !matchOk);
  if (!matchOk) valid = false;

  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account…";

  try {
    const { token, user } = await Api.register(name, email, password);
    Session.set({ token, user });
    window.location.href = "dashboard.html";
  } catch (err) {
    showAlert(err.message);
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign up";
  }
});
