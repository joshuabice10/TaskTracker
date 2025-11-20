"use strict";

const API = "http://127.0.0.1:5000";

const modalOverlay = document.querySelector(".modal-overlay");
const taskTitle = document.querySelector(".task-title");
const taskDescription = document.querySelector(".task-description");
const tasksList = document.querySelector(".task-list-container");
const modalSaveBtn = document.querySelector(".modal-save-btn");

let editID = null;
let completionNumber = null;

function toggleModal(bool) {
  if (bool) {
    modalOverlay.style.display = "flex";
  } else {
    modalOverlay.style.display = "none";
    resetForm();
  }
}

function load() {
  tasksList.innerHTML = "";

  fetch(`${API}/tasks`).then(function (response) {
    response.json().then(function (data) {
      data.forEach((task) => loadTasks(task));
    });
  });
}

function loadTasks(task) {
  let newTask = document.createElement("div");
  newTask.classList.add("task-container");

  let id = task.id;
  let title = task.title;
  let description = task.description;
  let completion = task.completion;

  newTask.innerHTML = taskContainerHtmlHandler(
    id,
    title,
    description,
    completion
  );

  tasksList.append(newTask);
}

function addNewTask() {
  let title = document.querySelector(".task-title").value;
  let description = document.querySelector(".task-description").value;

  let data = "title=" + encodeURIComponent(title);
  data += "&description=" + encodeURIComponent(description);

  let apiUrl = null;
  let submitMethod = null;
  let modalHeader = document.querySelector(".modal-header").textContent;
  if (modalHeader === "Edit Task") {
    submitMethod = "PUT";
    apiUrl = `${API}/tasks/${editID}`;
    data += "&completion=" + encodeURIComponent(completionNumber);
    document.querySelector(".modal-header").textContent = "Add New Task";
  } else {
    submitMethod = "POST";
    apiUrl = `${API}/tasks`;
  }

  fetch(apiUrl, {
    method: submitMethod,
    body: data,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  }).then(function () {
    load();
  });

  resetForm();
}

modalSaveBtn.addEventListener("click", () => {
  addNewTask();
  toggleModal(false);
});

function handleDelete(element) {
  const taskID = element.dataset.taskId;

  if (confirm("Are you sure you want to delete this task?")) {
    fetch(`${API}/tasks/${taskID}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }).then(function (response) {
      load();
    });
  }
}

function handleEdit(element) {
  const taskID = element.dataset.taskId;
  editID = taskID;

  const taskContainer = element.closest(".task-container");
  const taskContainerTitle = taskContainer.querySelector(
    "#task-container-title"
  ).textContent;
  const taskContainerDescription = taskContainer
    .querySelector("#task-container-description")
    .textContent.trim();
  const taskContainerCompletionBar =
    taskContainer.querySelector(".completion-bar");
  const taskContainerCompletionNumber =
    taskContainerCompletionBar.dataset.completionStatus;
  completionNumber = taskContainerCompletionNumber;

  toggleModal(true);
  document.querySelector(".modal-header").textContent = "Edit Task";
  taskTitle.value = taskContainerTitle;
  taskDescription.value = taskContainerDescription;
}

function handleCompleteTask(element) {
  const taskID = element.dataset.taskId;
  editID = taskID;

  const taskContainer = element.closest(".task-container");
  const taskContainerTitle = taskContainer.querySelector(
    "#task-container-title"
  ).textContent;
  const taskContainerDescription = taskContainer
    .querySelector("#task-container-description")
    .textContent.trim();

  completionNumber = 1;
  taskTitle.value = taskContainerTitle;
  taskDescription.value = taskContainerDescription;
  document.querySelector(".modal-header").textContent = "Edit Task";

  addNewTask();
}

function handleFailTask(element) {
  const taskID = element.dataset.taskId;
  editID = taskID;

  const taskContainer = element.closest(".task-container");
  const taskContainerTitle = taskContainer.querySelector(
    "#task-container-title"
  ).textContent;
  const taskContainerDescription = taskContainer
    .querySelector("#task-container-description")
    .textContent.trim();

  completionNumber = 0;
  taskTitle.value = taskContainerTitle;
  taskDescription.value = taskContainerDescription;
  document.querySelector(".modal-header").textContent = "Edit Task";

  addNewTask();
}

function resetForm() {
  taskTitle.value = "";
  taskDescription.value = "";
}

function taskContainerHtmlHandler(id, title, description, completion) {
  let color = null;

  switch (completion) {
    case 0:
      color = "rgb(255, 38, 0)";
      break;
    case 1:
      color = "rgb(34, 255, 0)";
      break;
    case 2:
      color = "rgb(40, 40, 40)";
      break;
  }

  const block = `<div class="edit-delete-btns">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="26"
              height="26"
              class="main-grid-item-icon"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              style="--accent-color: #fff194"
              data-task-id=${id}
              onclick="handleEdit(this)"
            >
              <path
                d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
              />
              <path
                d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
              />
            </svg>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="26"
              height="26"
              class="main-grid-item-icon"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              style="--accent-color: #ff6a6a"
              data-task-id=${id}
              onclick="handleDelete(this)"
            >
              <polyline points="3 6 5 6 21 6" />
              <path
                d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
              />
              <line x1="10" x2="10" y1="11" y2="17" />
              <line x1="14" x2="14" y1="11" y2="17" />
            </svg>
          </div>

          <div class="complete-fail-bar">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="30"
              height="30"
              class="main-grid-item-icon"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              id="completeBtn"
              data-task-id=${id}
              onclick="handleCompleteTask(this)"
            >
              <polyline points="9 11 12 14 22 4" />
              <path
                d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
              />
            </svg>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="30"
              height="30"
              class="main-grid-item-icon"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              id="failBtn"
              data-task-id=${id}
              onclick="handleFailTask(this)"
            >
              <rect height="18" rx="2" ry="2" width="18" x="3" y="3" />
              <line x1="9" x2="15" y1="9" y2="15" />
              <line x1="15" x2="9" y1="9" y2="15" />
            </svg>
          </div>

          <h2 id="task-container-title">${title}</h2>
          <p id="task-container-description">
            ${description}
          </p>
          <div
            class="completion-bar"
            data-completion-status="${completion}"
            style="background-color: ${color}"
          ></div>`;

  return block;
}

const logoutBtn = document.querySelector(".logout-btn");
logoutBtn.addEventListener("click", function () {
  {
    fetch(`${API}/sessions`, {
      headers: {
        "Content-Type": "application/x-www/form-urlencoded",
        Authorization: authorizationHeader(),
      },
      method: "DELETE",
    }).then(function (response) {
      console.log("Session deleted");
      localStorage.removeItem("sessionID");
      window.location.href = "login.html";
    });
  }
});

function authorizationHeader() {
  let sessionID = localStorage.getItem("sessionID");
  if (sessionID) {
    console.log("Found a session id in the auth header");
    return "Bearer " + sessionID;
  } else {
    return null;
  }
}

load();
