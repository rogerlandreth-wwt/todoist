// Custom Cypress commands for Todoist E2E tests

/**
 * Add a task to the current project
 * @param {string} taskName - The name of the task to add
 * @example cy.addTask('Buy groceries')
 */
Cypress.Commands.add('addTask', (taskName) => {
  cy.get('[data-testid="add-task-input"]').type(taskName);
  cy.get('[data-testid="add-task-submit"]').click();
});

/**
 * Create a new project
 * @param {string} projectName - The name of the project to create
 * @example cy.createProject('Work')
 */
Cypress.Commands.add('createProject', (projectName) => {
  cy.get('[data-testid="add-project-input"]').type(projectName);
  cy.get('[data-testid="add-project-submit"]').click();
});

/**
 * Select a project from the sidebar
 * @param {string} projectName - The name of the project to select
 * @example cy.selectProject('Work')
 */
Cypress.Commands.add('selectProject', (projectName) => {
  cy.contains('[data-testid="project-link"]', projectName).click();
});

/**
 * Complete a task by clicking its checkbox
 * @param {string} taskName - The name of the task to complete
 * @example cy.completeTask('Buy groceries')
 */
Cypress.Commands.add('completeTask', (taskName) => {
  cy.contains('[data-testid="task-item"]', taskName)
    .find('[data-testid="task-checkbox"]')
    .click();
});

/**
 * Archive a task
 * @param {string} taskName - The name of the task to archive
 * @example cy.archiveTask('Buy groceries')
 */
Cypress.Commands.add('archiveTask', (taskName) => {
  cy.contains('[data-testid="task-item"]', taskName)
    .find('[data-testid="task-archive"]')
    .click();
});

/**
 * Delete a project
 * @param {string} projectName - The name of the project to delete
 * @example cy.deleteProject('Work')
 */
Cypress.Commands.add('deleteProject', (projectName) => {
  cy.contains('[data-testid="project-link"]', projectName)
    .parent()
    .find('[data-testid="project-delete"]')
    .click();
  cy.get('[data-testid="confirm-delete"]').click();
});

/**
 * Toggle dark mode
 * @example cy.toggleDarkMode()
 */
Cypress.Commands.add('toggleDarkMode', () => {
  cy.get('[data-testid="dark-mode-toggle"]').click();
});

/**
 * Search for tasks
 * @param {string} searchTerm - The search term to use
 * @example cy.searchTasks('groceries')
 */
Cypress.Commands.add('searchTasks', (searchTerm) => {
  cy.get('[data-testid="search-input"]').type(searchTerm);
  cy.get('[data-testid="search-submit"]').click();
});
