/*
  login.js
  --------
  Validates the form, then calls the real /api/auth/login endpoint.
  On success we store the JWT + user info and head to the dashboard.
*/

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function showFieldError(fieldEl, hasError) {
  fieldEl.classList.toggle("has-error", hasError);
}

function showAlert(message) {
  const alertBox = document.getElementById("loginAlert");
  alertBox.textContent = message;
  alertBox.classList.add("show");
}

function hideAlert() {
  document.getElementById("loginAlert").classList.remove("show");
}

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert();

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const emailField = document.getElementById("emailField");
  const passwordField = document.getElementById("passwordField");
  const submitBtn = e.target.querySelector("button[type=submit]");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  let valid = true;

  showFieldError(emailField, !isValidEmail(email));
  if (!isValidEmail(email)) valid = false;

  showFieldError(passwordField, !password);
  if (!password) valid = false;

  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in…";

  try {
    const { token, user } = await Api.login(email, password);
    Session.set({ token, user });
    window.location.href = "dashboard.html";
  } catch (err) {
    showAlert(err.message);
    submitBtn.disabled = false;
    submitBtn.textContent = "Log in";
  }
});
