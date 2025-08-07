const form = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const themeToggle = document.getElementById("themeToggle");
const filters = document.querySelectorAll(".filters button");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";
let draggedIndex = null;

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  let filtered = tasks.filter(task => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  filtered.forEach((task, index) => {
    const li = document.createElement("li");
    li.setAttribute("draggable", "true");
    li.dataset.index = index;

    const info = document.createElement("div");
    info.className = "task-info";
    info.innerHTML = `<div class="${task.completed ? "completed-task" : ""}">${task.text}</div>
                      <small>${task.datetime || ""}</small>`;
    li.appendChild(info);

    const doneBtn = document.createElement("button");
    doneBtn.textContent = task.completed ? "Undo" : "Done";
    doneBtn.onclick = () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    };

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = () => {
      const newText = prompt("Edit your task:", task.text);
      if (newText !== null) {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
      }
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "X";
    delBtn.onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    };

    li.append(doneBtn, editBtn, delBtn);

    li.addEventListener("dragstart", (e) => {
      draggedIndex = +e.target.dataset.index;
      e.target.classList.add("dragging");
    });

    li.addEventListener("dragend", (e) => {
      e.target.classList.remove("dragging");
    });

    taskList.appendChild(li);
  });
}

taskList.addEventListener("dragover", (e) => {
  e.preventDefault();
  const afterElement = getDragAfterElement(taskList, e.clientY);
  const dragging = document.querySelector(".dragging");
  if (afterElement == null) {
    taskList.appendChild(dragging);
  } else {
    taskList.insertBefore(dragging, afterElement);
  }
});

taskList.addEventListener("drop", (e) => {
  e.preventDefault();
  const dragging = document.querySelector(".dragging");
  const newIndex = [...taskList.children].indexOf(dragging);
  if (draggedIndex !== null && newIndex !== draggedIndex) {
    const movedTask = tasks.splice(draggedIndex, 1)[0];
    tasks.splice(newIndex, 0, movedTask);
    saveTasks();
    renderTasks();
  }
  draggedIndex = null;
});

function getDragAfterElement(container, y) {
  const elements = [...container.querySelectorAll("li:not(.dragging)")];
  return elements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  const datetime = taskDate.value;
  if (text) {
    tasks.push({ text, datetime, completed: false });
    saveTasks();
    renderTasks();
    form.reset();
  }
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("light") ? "☀️" : "🌙";
});

filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    filter = button.dataset.filter;
    renderTasks();
  });
});

renderTasks();
