import { projects } from "./project.js";
import { tabs } from "./tab.js";
import { populateStorage } from "./storage.js";

export default class Task {
    constructor(title, dueDate, description, isImportant) {
        this.id = crypto.randomUUID();
        this.title = title
        this.dueDate = dueDate
        this.description = description
        this.isImportant = false;
        this.isCompleted = false; 
    }
}



export function createTask(tabIndex, projIndex, title, dueDate, description, priority) {
    const task = new Task(title, dueDate, description, priority)
    if (tabIndex == 1) tabs[tabIndex].items.push(task)
    if (tabIndex == 2) projects[projIndex].tasks.push(task)
    if (tabIndex == 0) {
        task.isImportant = true
        tabs[1].items.push(task)
        tabs[0].items.push(task)
    }
}

export function removeTask(tabIndex, projIndex, taskId) {
  if (tabIndex == 0) {
    const impIndex = findTaskIndex(tabs[0].items, taskId)
    if (impIndex !== -1) tabs[0].items.splice(impIndex, 1)

    const homeIndex = findTaskIndex(tabs[1].items, taskId)
    if (homeIndex !== -1) {
      tabs[1].items.splice(homeIndex, 1)
    } else {
      for (const project of projects) {
        const idx = findTaskIndex(project.tasks, taskId)
        if (idx !== -1) { project.tasks.splice(idx, 1); break }
      }
    }
    return
  }

  const targetTask = findTargetTask(tabIndex, projIndex, taskId)
  if (targetTask.isImportant) {
    const impIndex = findTaskIndex(tabs[0].items, taskId)
    if (impIndex !== -1) tabs[0].items.splice(impIndex, 1)
  }
  if (tabIndex < 2) {
    const taskIndex = findTaskIndex(tabs[tabIndex].items, taskId)
    if (taskIndex !== -1) tabs[tabIndex].items.splice(taskIndex, 1)
  }
  if (tabIndex == 2) {
    const taskIndex = findTaskIndex(projects[projIndex].tasks, taskId)
    if (taskIndex !== -1) projects[projIndex].tasks.splice(taskIndex, 1)
  }
}




export function updateTask(tabIndex, projIndex, taskId, newTitle, newDesc, newDueDate, newPriority) {
if (tabIndex < 2) {
        const targetTask = findTargetTask(tabIndex, projIndex, taskId)
        targetTask.title = newTitle
        targetTask.description = newDesc
        targetTask.dueDate = newDueDate
        targetTask.priority = newPriority
     
 }
if (tabIndex == 2) {
        const targetTask = findTargetTask(tabIndex, projIndex, taskId)
        targetTask.title = newTitle
        targetTask.description = newDesc
        targetTask.dueDate = newDueDate
        targetTask.priority = newPriority
    }
}

export function moveTask(currentProjIndex, newProjIndex, taskId) {
  let taskIndex, targetTask

  if (currentProjIndex === "none") {
    taskIndex = findTaskIndex(tabs[1].items, taskId)
    targetTask = tabs[1].items[taskIndex]
    tabs[1].items.splice(taskIndex, 1)
  } else {
    taskIndex = findTaskIndex(projects[currentProjIndex].tasks, taskId)
    targetTask = projects[currentProjIndex].tasks[taskIndex]
    projects[currentProjIndex].tasks.splice(taskIndex, 1)
  }

  if (newProjIndex === "none") {
    tabs[1].items.push(targetTask)
  } else {
    projects[newProjIndex].tasks.push(targetTask)
  }
}

export function toggleTaskCompletion(tabIndex, projIndex, taskId) {
    const targetTask = findTargetTask(tabIndex, projIndex, taskId)
    toggleBooleanProperty(targetTask, "isCompleted")
} 

export function toggleIsImportant(tabIndex, projIndex, taskId) {
    const targetTask = findTargetTask(tabIndex, projIndex, taskId)
    toggleBooleanProperty(targetTask, "isImportant")
    const importantTab = tabs[0]
    if (targetTask.isImportant && tabIndex != 0) importantTab.items.push(targetTask)
    else {
        const impIndex = findTaskIndex(importantTab.items, taskId)
        if (impIndex !== -1) importantTab.items.splice(impIndex, 1)
    }
}


export function findTargetTask(tabIndex, projIndex, taskId) {
    if (tabIndex < 2) {
        const taskIndex = findTaskIndex(tabs[tabIndex].items, taskId)
        const targetTask = tabs[tabIndex].items[taskIndex]
        if (taskIndex !== -1) return targetTask
    }
    if (tabIndex == 2) {
        const taskIndex = findTaskIndex(projects[projIndex].tasks, taskId) 
        const targetTask = projects[projIndex].tasks[taskIndex]
        if (taskIndex !== -1) return targetTask
    }
}

function findTaskIndex(array, id) {
    const taskIndex = array.findIndex(task => task.id === id)
    return taskIndex
}

function toggleBooleanProperty(targetTask,property) {
    if (targetTask[property] == false) targetTask[property] = true
    else if (targetTask[property] == true) targetTask[property] = false
}