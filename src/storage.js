import { projects } from "./project.js"
import { tabs } from "./tab.js"
import Task from "./task.js"
import { listCollapsed, currentTheme, currentTabIndex, currentProjIndex } from "./ui-render.js"
const inbox = tabs[1].items


export function populateStorage() {
    const projectsString = JSON.stringify(projects)
    localStorage.setItem("projects", projectsString)
    
    const inboxString = JSON.stringify(inbox)
    localStorage.setItem("inbox", inboxString)

    localStorage.setItem("theme", currentTheme )
    localStorage.setItem("listCollapsed", JSON.stringify(listCollapsed))
    
  localStorage.setItem("currentProjIndex", JSON.stringify(currentProjIndex))
  localStorage.setItem("currentTabIndex", JSON.stringify(currentTabIndex))
}


 
export function getDataFromStorage() {
    const inboxString = localStorage.getItem("inbox")
    const inboxTasks = inboxString ? JSON.parse(inboxString) : []
  
    inboxTasks.forEach(task => {
        inbox.push(task)
    })

    const projectsString = localStorage.getItem("projects")
    const projs = projectsString ? JSON.parse(projectsString) : []
    projs.forEach(proj => {
        projects.push(proj)
    })

    
}