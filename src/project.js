import { projectsTab } from "./tab.js";
import { icons } from "./assets.js";

export default class Project {
    constructor(title, icon, color) {
        this.id = crypto.randomUUID();
        this.title = title
        this.color = color
        this.icon = icons[icon]
        this.iconKey = icon
        this.tasks = []
    }
}

export const projects = projectsTab.items

export function createProject(title, icon, color) {
    const project = new Project(title, icon, color)
    projects.push(project)
}

export function removeProject(projectId) {
const index = projects.findIndex(project => project.id === projectId)
if (index !== -1) projects.splice(index, 1)
}

export function updateProject(projectId, newTitle, newIcon, newColor) {
    const index = projects.findIndex(project => project.id === projectId)
    const targetProject = projects[index]
    if (index !== -1) {
        targetProject.title = newTitle
        targetProject.icon = icons[newIcon]
        targetProject.color = newColor
        targetProject.iconKey = newIcon
    }
}