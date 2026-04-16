import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.12.0/firebase-auth.js";

console.log("script loaded");

// عناصر صفحة الدخول
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authMessage = document.getElementById("authMessage");

// تسجيل جديد
if (signupBtn) {
  signupBtn.addEventListener("click", async function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      authMessage.textContent = "Please fill in all fields.";
      return;
    }

    try {
      await createUserWithEmailAndPassword(window.auth, email, password);
      authMessage.textContent = "Account created successfully.";
      window.location.href = "dashboard.html";
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        authMessage.textContent = "This email is already registered.";
      } else if (error.code === "auth/weak-password") {
        authMessage.textContent = "Password should be at least 6 characters.";
      } else {
        authMessage.textContent = error.message;
      }
    }
  });
}

// تسجيل دخول
if (loginBtn) {
  loginBtn.addEventListener("click", async function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      authMessage.textContent = "Please fill in all fields.";
      return;
    }

    try {
      await signInWithEmailAndPassword(window.auth, email, password);
      authMessage.textContent = "Login successful.";
      window.location.href = "dashboard.html";
    } catch (error) {
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        authMessage.textContent = "Invalid email or password.";
      } else {
        authMessage.textContent = error.message;
      }
    }
  });
}