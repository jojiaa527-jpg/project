console.log("script loaded");

// عناصر صفحة الدخول
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authMessage = document.getElementById("authMessage");

// عناصر صفحة المهام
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

// صفحة الدخول
if (signupBtn) {
  signupBtn.addEventListener("click", function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      authMessage.textContent = "Please fill in all fields.";
      return;
    }

    authMessage.textContent = "Sign up will be connected to Firebase later.";
  });
}

if (loginBtn) {
  loginBtn.addEventListener("click", function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      authMessage.textContent = "Please fill in all fields.";
      return;
    }

    authMessage.textContent = "Login will be connected to Firebase later.";
  });
}

// إضافة مهمة
if (addTaskBtn) {
  addTaskBtn.addEventListener("click", function () {
    const taskName = taskInput.value.trim();
    const priority = prioritySelect.value;
    const dueDate = dueDateInput.value;

    if (!taskName) {
      alert("Please enter a task name.");
      return;
    }

    const newTask = {
      id: Date.now(),
      title: taskName,
      priority: priority,
      dueDate: dueDate,
      status: "active"
    };

    tasks.push(newTask);
    taskInput.value = "";
    dueDateInput.value = "";
    renderTasks();
  });
}

// فلتر الحالة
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

// فلتر الأولوية
if (priorityFilter) {
  priorityFilter.addEventListener("change", function () {
    currentPriority = priorityFilter.value;
    renderTasks();
  });
}

// عرض المهام
function renderTasks() {
  if (!taskList) return;

  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(function (task) {
    const statusMatch = task.status === currentFilter;

    const priorityMatch =
      currentPriority === "All" ||
      task.priority === currentPriority;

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
    checkbox.addEventListener("change", function () {
      toggleTaskStatus(task.id);
    });

    taskLeft.appendChild(checkbox);

    const taskContent = document.createElement("div");
    taskContent.classList.add("task-content");

    const taskTitle = document.createElement("h3");taskTitle.classList.add("task-title");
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
    editButton.addEventListener("click", function () {
      editTask(task.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("delete-btn");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    taskActions.appendChild(editButton);
    taskActions.appendChild(deleteButton);

    taskCard.appendChild(taskLeft);
    taskCard.appendChild(taskContent);
    taskCard.appendChild(taskActions);

    taskList.appendChild(taskCard);
  });
}

// تغيير الحالة
function toggleTaskStatus(id) {
  tasks = tasks.map(function (task) {
    if (task.id === id) {
      return {
        ...task,
        status: task.status === "active" ? "completed" : "active"
      };
    }
    return task;
  });

  renderTasks();
}

// حذف
function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });

  renderTasks();
}

// تعديل
function editTask(id) {
  const task = tasks.find(function (task) {
    return task.id === id;
  });

  if (!task) return;

  const newTitle = prompt("Edit task title:", task.title);

  if (!newTitle || newTitle.trim() === "") return;

  task.title = newTitle.trim();
  renderTasks();
}

// تسجيل الخروج
if (logoutBtn) {
  logoutBtn.addEventListener("click", function () {
    alert("Logout will be connected to Firebase later.");
  });
}

// تشغيل أولي
renderTasks();