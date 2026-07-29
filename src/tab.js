import { icons } from "./assets.js";

const tabs = []

 class Tab {
    constructor(id, title, description, icon, color) {
        this.id = id
        this.title = title
        this.description = description;
        this.color = color
        this.icon = icon;
        this.items = []
    }
 } 

const importantTab = new Tab("important","Important","All tasks marked as important are stored here",`${icons.important}`,"crimson")
const defaultTab = new Tab("inbox","Inbox","Tasks that haven't been sorted into a project yet", `${icons.inbox}`,"blue")
const projectsTab = new Tab("projects","","")
tabs.push(importantTab, defaultTab, projectsTab)



export {tabs, projectsTab, importantTab}
