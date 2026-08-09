import { tabs } from "./tab.js";
import { icons, softColors, iconOptions } from "./assets.js";
import { projects, removeProject, createProject, updateProject } from "./project.js";
import { createTask, toggleIsImportant, toggleTaskCompletion, findTargetTask, removeTask, moveTask, updateTask } from "./task.js";

let currentProjectId = null; 
let currentProjectItem = null; 

export let currentTabIndex = null;
export let currentProjIndex = null;

export let listCollapsed = false
export let currentTheme = "light"


window.currentTheme = currentTheme

const body = document.querySelector("body")

const mainContent = document.getElementById("content");
const taskContainer = document.querySelector(".task-container");
const viewHeader = document.querySelector(".view-header");
const viewDesc = document.querySelector(".view-description");
const projectList = document.querySelector(".projects-list");
const tabItems = document.querySelectorAll(".tab")

const collapseIcon = document.querySelector(".collapse-icon")
collapseIcon.innerHTML = icons.chevron_up

const projDialogHeader = document.querySelector(".proj-dialog-header")
const projActionBtn = document.querySelector(".proj-action-btn")
const projectDialog = document.getElementById("project-dialog")
const closeProjDialogBtn = document.querySelector(".close-proj-dialog-btn")

const taskDialogHeader = document.querySelector(".task-dialog-header")
const closeTaskDialogBtn = document.querySelector(".close-task-dialog-btn")
const addTaskBtn = document.querySelector(".add-task-btn")
const taskDialog = document.getElementById("task-dialog")
const taskActionBtn = document.querySelector(".task-action-btn")

const allTasksBtn = document.querySelector(".all-tasks-btn")
const activeTabBtn = document.querySelector(".active-tasks-btn")
const completedTabBtn = document.querySelector(".completed-tasks-btn")

const themeToggleBtn = document.querySelector(".theme-toggle-btn")
themeToggleBtn.innerHTML = icons.moon

themeToggleBtn.addEventListener("click", () => toggleTheme(currentTheme))

function toggleTheme(currTheme) {
  if (currTheme == "light") {
    themeToggleBtn.innerHTML = icons.sun
    currentTheme = "dark"
    body.classList.add("dark-theme")
  }
  else {
    themeToggleBtn.innerHTML = icons.moon
    currentTheme = "light"
    body.classList.remove("dark-theme")
  }
}

allTasksBtn.addEventListener("click", () => {
  renderTaskList("all")
  setActiveFilterTab(allTasksBtn)
})
activeTabBtn.addEventListener("click", () => {
  renderTaskList("active")
  setActiveFilterTab(activeTabBtn)
})
completedTabBtn.addEventListener("click", () => {
  renderTaskList("completed")
  setActiveFilterTab(completedTabBtn)
})

const tabsBtns = document.querySelectorAll(".tab-btn")


closeProjDialogBtn.addEventListener("click", () => {
  resetProjectForm()
  projectDialog.close()
})
closeTaskDialogBtn.addEventListener("click", () => {
  resetTaskForm()
  taskDialog.close()
})

export function applyStoredSettings() {
  currentTheme = localStorage.getItem("theme") || "light"
  if (currentTheme === "dark") {
    body.classList.add("dark-theme")
    themeToggleBtn.innerHTML = icons.sun
  } else {
    themeToggleBtn.innerHTML = icons.moon
  }

  listCollapsed = JSON.parse(localStorage.getItem("listCollapsed")) ?? false
  if (listCollapsed) {
    const projectsList = document.querySelector(".projects-list")
    const collapseIcon = document.querySelector(".collapse-icon")
    projectsList.style.display = "none"
    collapseIcon.innerHTML = icons.chevron_down
  }

  currentProjIndex = JSON.parse(localStorage.getItem("currentProjIndex"))
  currentTabIndex = JSON.parse(localStorage.getItem("currentTabIndex"))

  if (currentTabIndex === null) currentTabIndex = 1  
  tabs[0].items = [...tabs[1].items, ...projects.flatMap(p => p.tasks)].filter(task => task.isImportant)
  if (currentTabIndex == 0) {
    renderTabView(0) 
    setTabActive(tabItems[0])
  }
  if (currentTabIndex == 1) {
    renderTabView(1) 
    setTabActive(tabItems[1])
  }
  if (currentTabIndex == 2) {
    renderProjectView(currentProjIndex)
  }
    
    

}


export function renderTabView(tabIndex) {
  currentTabIndex = tabIndex
  currentProjIndex = "none"
  const tab = tabs[tabIndex];
  viewDesc.textContent = tab.description;
  viewHeader.innerHTML = `${tab.icon.replace("<svg", `<svg style="fill: ${tab.color};"`)} <h1 style="color: ${tab.color};">${tab.title}</h1>`;
  mainContent.style.backgroundColor = softColors[tab.color]
  addTaskBtn.style.backgroundColor = tab.color
  tabsBtns.forEach(btn => {
    btn.style.color = tab.color
  })
  viewDesc.className = `view-description desc-${tab.id}`;
  renderTaskList()
  setActiveFilterTab(tabsBtns[0], tab.color)
  updateViewDescVisibility(tab)
  
}

export function renderProjectView(projIndex) {
  currentProjIndex = projIndex
  currentTabIndex = 2
  const project = projects[projIndex];
  viewHeader.innerHTML = `${project.icon.replace("<svg", `<svg style="fill: ${project.color};"`)} <h1 style="color: ${project.color};">${project.title}</h1>`;
  mainContent.style.backgroundColor = softColors[project.color];
  addTaskBtn.style.backgroundColor = project.color
    tabsBtns.forEach(btn => {
    btn.style.color = project.color
  })
  renderTaskList()
  setActiveFilterTab(tabsBtns[0], project.color)
  viewDesc.style.visibility = "hidden";
}

export function renderProjectTab(projects) {
  projectList.innerHTML = "";
  for (let i = 0; i < projects.length; i++) {
    const projectItem = document.createElement("li");
    projectItem.classList.add("project-item");
    projectItem.classList.add("tab");
    projectItem.dataset.projIndex = i;
    projectItem.dataset.id = projects[i].id
    projectItem.innerHTML = `${projects[i].icon.replace("<svg", `<svg style="fill: ${projects[i].color};"`)} <span>${projects[i].title}</span>`;
    projectItem.addEventListener("click", () => {
      renderProjectView(i)
  
      setTabActive(projectItem)
    });

    projectItem.addEventListener("contextmenu", (e) => {
      event.preventDefault();
      showContextMenu(projectItem);
    });
    projectList.append(projectItem);
   
  }
}

function showContextMenu(projectItem) {
  const existingMenu = document.querySelector(".context-menu");
  if (existingMenu) {
    existingMenu.parentElement.removeChild(existingMenu);
  }
  const projectId = projectItem.dataset.id;
  const contextMenu = document.createElement("div");
  const removeProjBtn = document.createElement("button");
  removeProjBtn.innerHTML = `${icons.remove} Remove project`
  removeProjBtn.classList.add("menu-remove-btn")
  removeProjBtn.addEventListener("click", (e) => {
    
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this project?")) {
      deleteProject(projectId);
    } 
      removeContextMenu(projectItem);
    
  });

  const updateProjBtn = document.createElement("button");
  updateProjBtn.innerHTML = `${icons.update} Update project`;
  updateProjBtn.addEventListener("click", (event) => {
    event.stopPropagation()
    renderUpdateProjDialog(projectId, projectItem)
    removeContextMenu(projectItem);

  } )
  contextMenu.append(updateProjBtn, removeProjBtn);
  contextMenu.className = "context-menu";
  projectItem.append(contextMenu);
  document.addEventListener("click",() => removeContextMenu(projectItem),
    { once: true },
  );
  
}

function removeContextMenu(projectItem) {
  const contextMenu = document.querySelector(".context-menu");
  if (contextMenu && contextMenu.parentNode === projectItem) {
    projectItem.removeChild(contextMenu);
  }
}

function deleteProject(projectId) {
removeProject(projectId)
renderProjectTab(projects)
renderTabView(1)
setTabActive(tabItems[1])
}

export function setTabActive(item) {
      const tabItems = document.querySelectorAll(".tab")
      tabItems.forEach((tab) => tab.classList.remove("active-tab"))
      item.classList.add("active-tab")
}



export function renderCreateProjDialog() {
  currentProjectId = null; 
  currentProjectItem = null; 
  projDialogHeader.textContent = "Create project"
  projActionBtn.textContent = "Create"
  resetProjectForm();
  projectDialog.showModal()
  document.activeElement?.blur();
}

export function renderUpdateProjDialog(projectId, projectItem) {
    currentProjectId = projectId;
    currentProjectItem = projectItem;
    const projectName = projectItem.querySelector("span").textContent;
    projDialogHeader.textContent = `Update ${projectName}`;
    projActionBtn.textContent = "Update";
   
    document.getElementById("projName").value = projectName;
    makeInputsChecked(projectId);
    projectDialog.showModal();
    document.activeElement?.blur();

}

export function renderCreateTaskDialog() {
taskDialogHeader.textContent = "Create new task"
taskActionBtn.textContent = "Create"
taskDialog.showModal()
document.activeElement?.blur();
}



export function renderTaskList(filter = "all") {
taskContainer.innerHTML = ""
let tasks;
let checkboxColor;
if (currentTabIndex < 2) {
  tasks = tabs[currentTabIndex].items
  checkboxColor = tabs[currentTabIndex].color
}
if (currentTabIndex == 2) {
  tasks = projects[currentProjIndex].tasks
  checkboxColor = projects[currentProjIndex].color
}

  const tasksToShow = tasks.filter(task => {
    if (filter === "active") return !task.isCompleted
    if (filter === "completed") return task.isCompleted
    return true
  })

  tasksToShow.forEach(targetTask => {
  const taskItem = document.createElement("div")
  taskItem.classList.add("task-item")
  taskItem.dataset.id = targetTask.id
  const taskId = taskItem.dataset.id

  const taskInfo = document.createElement("div")
  taskInfo.classList.add("task-info")
  const completedCheckbox = document.createElement("input")
  completedCheckbox.classList.add("completed-checkbox")
  completedCheckbox.type = "checkbox"
  completedCheckbox.title = "Mark as completed"
  completedCheckbox.style.setProperty('--checkbox-color', checkboxColor)

  const leftPanel = document.createElement("div")
  leftPanel.classList.add("left-panel")
  const taskTitle = document.createElement("span")
  const taskDueDate = document.createElement("span")
  const toggleImportantBtn = document.createElement("span")
  toggleImportantBtn.innerHTML = icons.important
  toggleImportantBtn.title = "Mark as important"

  if (targetTask.isCompleted) completedCheckbox.checked = true   
  if (targetTask.isImportant) {
    const svg = toggleImportantBtn.querySelector("svg")
    if (svg) svg.style.fill = "crimson"
  }

  completedCheckbox.addEventListener("click", () => toggleTaskCompletion(currentTabIndex, currentProjIndex, taskId))
  toggleImportantBtn.addEventListener("click", () => {
    toggleIsImportant(currentTabIndex, currentProjIndex, taskId)
    updateViewDescVisibility(tabs[currentTabIndex])
    renderTaskList()
  })

  taskItem.addEventListener("click", (event) => {
    if (event.target === taskItem) {
      event.stopPropagation()
      renderTaskDetails(taskId)
    }
  })

  taskInfo.append(taskTitle, taskDueDate)
  leftPanel.append(completedCheckbox, taskInfo)
  taskItem.append(leftPanel, toggleImportantBtn)
  taskContainer.append(taskItem)
  taskTitle.textContent = targetTask.title
  taskDueDate.textContent = targetTask.dueDate
})
}


taskActionBtn.addEventListener("click", (event) => {
  const taskNameInput = document.getElementById("taskName")
  const taskDueDate = document.getElementById("dueDate") 
if (!taskNameInput.checkValidity()) {
  taskNameInput.reportValidity()
  return
}
if (!taskDueDate.checkValidity()) {
  taskDueDate.reportValidity()
  return
}
  event.preventDefault();
  const taskNameValue = document.getElementById("taskName").value
  const dueDateValue = document.getElementById("dueDate").value
  const taskDescValue = document.getElementById("task-description").value
  createTask(currentTabIndex, currentProjIndex, taskNameValue, dueDateValue, taskDescValue, false)
  renderTaskList()
  resetTaskForm()
  updateViewDescVisibility(tabs[currentTabIndex])
  taskDialog.close()
})

projActionBtn.addEventListener("click", (event) => {
  const projNameInput = document.getElementById("projName")
    if (!projNameInput.checkValidity()) {
    projNameInput.reportValidity()  
    return
  }
    event.preventDefault();
    const projNameValue = document.getElementById("projName").value;
    const selectedIcon = document.querySelector('input[name="icon"]:checked').value;
    const selectedColor = document.querySelector('input[name="color"]:checked').value;

    if (currentProjectId) {
        
        updateProject(currentProjectId, projNameValue, selectedIcon, selectedColor);
        renderProjectTab(projects);

    } else {
 
        createProject(projNameValue, selectedIcon, selectedColor);
        renderProjectTab(projects);
        resetProjectForm()
    }
    projectDialog.close();
});
function resetProjectForm() {
  const projNameInput = document.getElementById("projName")
  const firstColor = document.querySelector('.colors input');
  const firstIcon = document.querySelector(`.icons input`)
  firstColor.checked = true
  firstIcon.checked = true
  projNameInput.value = ""
}
function resetTaskForm() {
  const taskNameInput = document.getElementById("taskName")
  const dueDateInput = document.getElementById("dueDate")
  const taskDescInput = document.getElementById("task-description")
  taskNameInput.value = ""
  dueDateInput.value = ""
  taskDescInput.value = ""
}
function makeInputsChecked(projectId) {
  const index = projects.findIndex(project => project.id === projectId)
  const targetProject = projects[index] 
  
  const targetColor = document.querySelector(`input[value=${targetProject.color}]`)
  targetColor.checked = true
  const targetIcon = document.querySelector(`input[value=${targetProject.iconKey}]`)
  targetIcon.checked = true
}

export function toggleProjectsList() {
  
    const projectsList = document.querySelector(".projects-list")
      if (listCollapsed == false) {
        projectsList.style.display = "none"
        listCollapsed = true
        collapseIcon.innerHTML = icons.chevron_down
      }
      else {
        projectsList.style.display = ""
        listCollapsed = false
        collapseIcon.innerHTML = icons.chevron_up
      }
}



export function renderTaskDetails(taskId) {
  
  const targetTask = findTargetTask(currentTabIndex, currentProjIndex, taskId)
  const existingPanel = document.querySelector(".task-details");
  if (existingPanel) closeTaskDetalis();

  const taskDetalis = document.createElement("aside")
  taskDetalis.dataset.taskId = taskId
  taskDetalis.dataset.tabIndex = currentTabIndex
  taskDetalis.dataset.projIndex = currentProjIndex
  taskDetalis.classList.add("task-details")
  body.style.gridTemplateColumns = "250px 5fr 1.5fr"
  const closeTaskBtn = document.createElement("span")
  closeTaskBtn.classList.add("close-task-detalis-btn")
  closeTaskBtn.addEventListener("click", () => closeTaskDetalis())
  
const form = document.createElement("form");
form.classList.add("task-form")

const formHeader = document.createElement("h2")
formHeader.textContent = "Task detalis"

const titleInput = document.createElement("input");
titleInput.type = "text";
titleInput.id = "edit-title";
titleInput.value = targetTask.title;
const titleLabel = document.createElement("label")
titleLabel.textContent = "Task name"
titleLabel.className = "input-name"

const descriptionTextarea = document.createElement("textarea");
descriptionTextarea.id = "edit-description";
descriptionTextarea.value = targetTask.description
const descLabel = document.createElement("label")
descLabel.textContent = "Description"
descLabel.className = "input-name"

const dueDateInput = document.createElement("input");
dueDateInput.type = "date";
dueDateInput.id = "edit-due-date";
dueDateInput.value = targetTask.dueDate
const dueDateLabel = document.createElement("label")
dueDateLabel.textContent = "Due date"
dueDateLabel.className = "input-name"



const projectSelect = document.createElement("select")
projectSelect.addEventListener("change", (event) => {
   const panel = document.querySelector(".task-details")
  if (event.target.value === "none") {
    moveTask(currentProjIndex, "none", taskId)
    panel.dataset.projIndex = "none"
    panel.dataset.tabIndex = 1
    renderTabView(1)
    renderTaskList()
    setTabActive(tabItems[1])
  } else {
    const newProjIndex = Number(event.target.value)
    moveTask(currentProjIndex, newProjIndex, taskId)
    panel.dataset.projIndex = newProjIndex
    panel.dataset.tabIndex = 2 
    renderProjectView(newProjIndex)
    renderTaskList()
    const projItems = document.querySelectorAll(".project-item")
    setTabActive(projItems[newProjIndex])
  }
})
const optionNoProject = document.createElement("option")
optionNoProject.textContent = "No project"
optionNoProject.value = "none"
projectSelect.append(optionNoProject)
 for (let i = 0; i < projects.length; i++) {
  const option = document.createElement("option")
  option.textContent = projects[i].title
  option.value = i
  projectSelect.append(option)
 }
 projectSelect.value = currentProjIndex
const projectSelectLabel = document.createElement("label")
projectSelectLabel.textContent = "Move task"
projectSelectLabel.classList = "input-name"
 
const deleteBtn = document.createElement("button");
deleteBtn.id = "delete-task-btn";
deleteBtn.title = "Delete task permanently"
deleteBtn.innerHTML = icons.remove
deleteBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to delete this task?")) {
   removeTask(currentTabIndex, currentProjIndex, taskId)
  document.querySelector(".task-details").remove() 
  body.style.gridTemplateColumns = ""
  renderTaskList()
  updateViewDescVisibility(tabs[currentTabIndex])
  }

})

titleLabel.append(titleInput)
dueDateLabel.append(dueDateInput)
descLabel.append(descriptionTextarea)
projectSelectLabel.append(projectSelect)
form.append(formHeader, titleLabel, dueDateLabel, descLabel, projectSelectLabel);
if (currentTabIndex == 0) projectSelectLabel.remove()
taskDetalis.append(form, deleteBtn, closeTaskBtn)
body.append(taskDetalis)

}

function closeTaskDetalis() {
  const taskDetalis = document.querySelector(".task-details")
  if (!taskDetalis) return  
  const taskId = taskDetalis.dataset.taskId
  const tabIndex = taskDetalis.dataset.tabIndex
  const projIndex = taskDetalis.dataset.projIndex === "none" ? "none" : Number(taskDetalis.dataset.projIndex)

  const newTitle = taskDetalis.querySelector("#edit-title").value
  const newDesc = taskDetalis.querySelector("#edit-description").value
  const newDueDate = taskDetalis.querySelector("#edit-due-date").value

  const targetTask = findTargetTask(tabIndex, projIndex, taskId)
  if (targetTask) {
  updateTask(tabIndex, projIndex, taskId, newTitle, newDesc, newDueDate)
  renderTaskList()
  setActiveFilterTab(tabsBtns[0])
  }
 

  taskDetalis.remove()
  body.style.gridTemplateColumns = ""
}

document.addEventListener("click", (event) => {
  const panel = document.querySelector(".task-details");
  if (!panel) return;

  const clickedInsidePanel = panel.contains(event.target);
  const clickedOnTaskItem = event.target.closest(".task-item");

  if (!clickedInsidePanel && !clickedOnTaskItem) {
    closeTaskDetalis();
  }
});

function updateViewDescVisibility(tab) {
  viewDesc.style.visibility = tab.items.length === 0 ? "visible" : "hidden"
}
function setActiveFilterTab(btn, color) {
  const tabsBtns = document.querySelectorAll(".tab-btn")
  tabsBtns.forEach(btn => btn.classList.remove("tab-btn-active"))
  btn.classList.add("tab-btn-active")
  btn.style.setProperty("--border-color", color)
}


const iconPickerContainer = document.querySelector(".icon-picker") 

iconOptions.forEach(({ id, icon }) => {
  const wrapper = document.createElement("div")
  wrapper.classList.add("icon-option")

  const radio = document.createElement("input")
  radio.type = "radio"
  radio.name = "icon"
  radio.id = id
  radio.value = id
  if (id === "work") radio.checked = true 

  wrapper.innerHTML = icon        
  wrapper.prepend(radio)          

  iconPickerContainer.append(wrapper)
})