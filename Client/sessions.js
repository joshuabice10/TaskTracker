"use strict";

const API = "http://127.0.0.1:5000";

function delete_session() {
  fetch(`${API}/sessions`, {
    headers: {
      "Content-Type": "applicaton/x-www/form-urlencoded",
      Authorization: authorizationHeader(),
    },
    method: "DELETE",
  }).then(function (response) {
    console.log("Session deleted");
  });
}

function processLogo() {
  console.log("Clicked the button");

  let data = "logo=" + encodeURIComponent(logo.style.display);
  fetch(`${API}/sessions/settings`, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: authorizationHeader(),
    },
    method: "PUT",
    body: data,
  }).then(function (response) {
    console.log("The response is ", response.text());
    console.log(logo.style.display);
  });
}

function authorizationHeader() {
  let sessionID = localStorage.getItem("sessionID");
  if (sessionID) {
    console.log("Found a session id in the auth header");
    return "Bearer " + sessionID;
  } else {
    return null;
  }
}

function createSessionID() {
  fetch(`${API}/sessions`, {
    headers: {
      Authorization: authorizationHeader(),
    },
  }).then(function (response) {
    if (response.status == 200) {
      response.json().then(function (session) {
        localStorage.setItem("sessionID", session.id);
        if (session.data.logoDisplay) {
          logo.style.display = session.data.logoDisplay;
        }
      });
    }
  });
}

createSessionID();
