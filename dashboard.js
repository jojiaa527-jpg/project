import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/12.12.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.12.0/firebase-auth.js";

const logoutBtn = document.getElementById("logoutBtn");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
const taskList = document.getElementById("taskList");
const activeTab = document.getElementById("activeTab");
const completedTab = document.getElementById("completedTab");
const priorityFilter = document.getElementById("priorityFilter");

let tasks = [];
let currentFilter = "active";
let currentPriority = "All";
let currentUser = null;

onAuthStateChanged(window.auth, async function (user) {
  if (user) {
    currentUser = user;
    await loadTasks();
  } else {
    window.location.href = "login.html";
  }
});

if (addTaskBtn) {
  addTaskBtn.addEventListener("click", async function () {
    const taskName = taskInput.value.trim();
    const priority = prioritySelect.value;
    const dueDate = dueDateInput.value;

    if (!taskName) {
      alert("Please enter a task name.");
      return;
    }

    try {
      await addDoc(collection(window.db, "tasks"), {
        title: taskName,
        priority: priority,
        dueDate: dueDate,
        status: "active",
        userId: currentUser.uid
      });

      taskInput.value = "";
      dueDateInput.value = "";

      await loadTasks();
    } catch (error) {
      console.error("Error adding task:", error);
    }
  });
}

if (activeTab) {
  activeTab.addEventListener("click", function () {
    currentFilter = "active";
    activeTab.classList.add("active-filter");
    if (completedTab) completedTab.classList.remove("active-filter");
    renderTasks();
  });
}

if (completedTab) {
  completedTab.addEventListener("click", function () {
    currentFilter = "completed";
    completedTab.classList.add("active-filter");
    if (activeTab) activeTab.classList.remove("active-filter");
    renderTasks();
  });
}

if (priorityFilter) {
  priorityFilter.addEventListener("change", function () {
    currentPriority = priorityFilter.value;
    renderTasks();
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async function () {
    await signOut(window.auth);
    window.location.href = "login.html";
  });
}

async function loadTasks() {
  if (!currentUser) return;

  try {
    const q = query(
      collection(window.db, "tasks"),
      where("userId", "==", currentUser.uid)
    );

    const querySnapshot = await getDocs(q);

    tasks = [];
    querySnapshot.forEach(function (docItem) {
      tasks.push({
        id: docItem.id,
        ...docItem.data()
      });
    });

    renderTasks();
  } catch (error) {
    console.error("Error loading tasks:", error);
  }
}

function renderTasks() {
  if (!taskList) return;

  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(function (task) {
    const statusMatch = task.status === currentFilter;
    const priorityMatch =
      currentPriority === "All" || task.priority === currentPriority;

    return statusMatch && priorityMatch;
  });

  filteredTasks.forEach(function (task) {
    const taskCard = document.createElement("div");
    taskCard.classList.add("task-card");

    if (task.status === "completed") {
      taskCard.classList.add("completed-task");
    }

    const taskLeft = document.createElement("div");
    taskLeft.classList.add("task-left");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.checked = task.status === "completed";
    checkbox.addEventListener("change", async function () {
      await toggleTaskStatus(task.id, task.status);
    });

    taskLeft.appendChild(checkbox);

    const taskContent = document.createElement("div");taskContent.classList.add("task-content");

    const taskTitle = document.createElement("h3");
    taskTitle.classList.add("task-title");
    taskTitle.textContent = task.title;

    const taskMeta = document.createElement("div");
    taskMeta.classList.add("task-meta");

    const priorityTag = document.createElement("span");
    priorityTag.classList.add("priority-tag", task.priority.toLowerCase());
    priorityTag.textContent = task.priority;

    const taskDate = document.createElement("span");
    taskDate.classList.add("task-date");
    taskDate.textContent = "Due: " + (task.dueDate || "No date");

    taskMeta.appendChild(priorityTag);
    taskMeta.appendChild(taskDate);

    taskContent.appendChild(taskTitle);
    taskContent.appendChild(taskMeta);

    const taskActions = document.createElement("div");
    taskActions.classList.add("task-actions");

    const editButton = document.createElement("button");
    editButton.classList.add("edit-btn");
    editButton.textContent = "Edit";
    editButton.addEventListener("click", async function () {
      await editTask(task);
    });

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("delete-btn");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", async function () {
      await deleteTask(task.id);
    });

    taskActions.appendChild(editButton);
    taskActions.appendChild(deleteButton);

    taskCard.appendChild(taskLeft);
    taskCard.appendChild(taskContent);
    taskCard.appendChild(taskActions);

    taskList.appendChild(taskCard);
  });
}

async function toggleTaskStatus(taskId, currentStatus) {
  try {
    const taskRef = doc(window.db, "tasks", taskId);

    await updateDoc(taskRef, {
      status: currentStatus === "active" ? "completed" : "active"
    });

    await loadTasks();
  } catch (error) {
    console.error("Error updating status:", error);
  }
}

async function deleteTask(taskId) {
  try {
    await deleteDoc(doc(window.db, "tasks", taskId));
    await loadTasks();
  } catch (error) {
    console.error("Error deleting task:", error);
  }
}

async function editTask(task) {
  const newTitle = prompt("Edit task title:", task.title);

  if (!newTitle || newTitle.trim() === "") return;

  try {
    const taskRef = doc(window.db, "tasks", task.id);

    await updateDoc(taskRef, {
      title: newTitle.trim()
    });

    await loadTasks();
  } catch (error) {
    console.error("Error editing task:", error);
  }
}