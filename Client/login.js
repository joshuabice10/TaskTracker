"use strict";

const API = "http://127.0.0.1:5000";

const loginContainer = document.querySelector(".login-container");
const registerContainer = document.querySelector(".register-container");
const registerLoginBtn = document.querySelector(".register-login-btn");
const registerSubmitBtn = document.querySelector(".register-btn-submit");
const loginBtn = document.querySelector(".login-btn");

const cancelBtn = document.querySelector(".modal-cancel-btn");

// Registered fields
const firstName = document.querySelector("#first-name");
const lastName = document.querySelector("#last-name");
const registrationEmail = document.querySelector(".email-register");
const registrationPassword = document.querySelector(".password-register");

// Login fields
const emailLogin = document.querySelector(".email-login");
const passwordLogin = document.querySelector(".password-login");

// Other
const logo = document.querySelector(".logo");

registerLoginBtn.addEventListener("click", () => {
  loginContainer.style.display = "none";
  registerContainer.style.display = "flex";
});

cancelBtn.addEventListener("click", () => {
  registerContainer.style.display = "none";
  loginContainer.style.display = "flex";
  resetRegister();
});

function handleRegister() {
  if (
    firstName.value &&
    lastName.value &&
    registrationEmail.value &&
    registrationPassword.value
  ) {
    let data = "first_name=" + encodeURIComponent(firstName.value);
    data += "&last_name=" + encodeURIComponent(lastName.value);
    data += "&email=" + encodeURIComponent(registrationEmail.value);
    data += "&password=" + encodeURIComponent(registrationPassword.value);

    fetch(`${API}/tasks/register`, {
      method: "POST",
      body: data,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }).then(function () {
      confirm("Your account has been created successfully!");
      registerContainer.style.display = "none";
      loginContainer.style.display = "flex";
      resetRegister();
    });
  }
}

function handleLogin() {
  if (emailLogin.value && passwordLogin.value) {
    let data = "email=" + encodeURIComponent(emailLogin.value);
    data += "&password=" + encodeURIComponent(passwordLogin.value);
    console.log(passwordLogin.value);
    console.log(data);

    fetch(`${API}/tasks/login`, {
      method: "POST",
      body: data,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        console.log("Login returned:", data);

        if (data.id) {
          localStorage.setItem("sessionID", data.id);
        }

        confirm("You have logged in successfully");
        window.location.href = "index.html";
      })
      .catch(function (error) {
        console.error("Error:", error);
      });
  }
}

loginBtn.addEventListener("click", () => {
  handleLogin();
});

registerSubmitBtn.addEventListener("click", () => handleRegister());

function resetRegister() {
  firstName.value = "";
  lastName.value = "";
  registrationEmail.value = "";
  registrationPassword.value = "";
}
