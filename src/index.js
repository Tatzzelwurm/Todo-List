import './styles.css';
import Task from "./task.js"
import Project from "./project.js"
import { projects } from './project.js';
import { tabs } from './tab.js';
import { renderTabView, renderProjectTab, renderProjectView, setTabActive, renderCreateProjDialog, renderCreateTaskDialog, renderTaskList, toggleProjectsList, applyStoredSettings} from './ui-render.js';
import { createProject } from "./project.js"
import { createTask } from './task.js';
import { populateStorage, getDataFromStorage } from './storage.js';
if (localStorage.length == 0) createProject("Sample project", "home", "orange")

getDataFromStorage()
applyStoredSettings()
window.tabs = tabs
window.projects = projects

const addProjBtn = document.querySelector(".add-proj-btn")
const addTaskBtn = document.querySelector(".add-task-btn")
const tabItems = document.querySelectorAll(".tab")
const projectsTab = tabItems[2]

tabItems.forEach(tab => {
    const tabIndex = tab.dataset.tabIndex
    if (tabIndex != 2) {
        tab.addEventListener("click", () => {
            renderTabView(tabIndex)
            renderTaskList()
        })
        tab.addEventListener("click", () => setTabActive(tab))
    } 
})


addProjBtn.addEventListener("click", () => renderCreateProjDialog())
addTaskBtn.addEventListener("click", () => renderCreateTaskDialog())



projectsTab.addEventListener("click", () => toggleProjectsList())


renderProjectTab(projects)
renderTaskList()
window.addEventListener("beforeunload", populateStorage)