describe('Project Management', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should view tasks by project', () => {
    const projectName = 'Work';
    const taskName = 'Work task';
    
    cy.createProject(projectName);
    cy.selectProject(projectName);
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });

  it('should show empty state for new project', () => {
    const projectName = 'Empty Project';
    
    cy.createProject(projectName);
    cy.selectProject(projectName);
    
    // Should show empty state message
    cy.get('[data-testid="empty-state"]').should('exist');
  });

  it('should delete a project', () => {
    const projectName = 'Delete Me';
    
    cy.createProject(projectName);
    cy.deleteProject(projectName);
    
    // Project should no longer exist
    cy.contains('[data-testid="project-link"]', projectName).should('not.exist');
  });

  it('should handle deleting project with tasks', () => {
    const projectName = 'Project with tasks';
    const taskName = 'Task in project';
    
    cy.createProject(projectName);
    cy.selectProject(projectName);
    cy.addTask(taskName);
    
    cy.deleteProject(projectName);
    
    // Project should be deleted
    cy.contains('[data-testid="project-link"]', projectName).should('not.exist');
  });

  it('should show project count in sidebar', () => {
    const projects = ['Project 1', 'Project 2', 'Project 3'];
    
    projects.forEach((project) => {
      cy.createProject(project);
    });
    
    // All projects should be visible in sidebar
    projects.forEach((project) => {
      cy.contains('[data-testid="project-link"]', project).should('exist');
    });
  });

  it('should maintain task list when switching projects', () => {
    const project1 = 'Project 1';
    const project2 = 'Project 2';
    const task1 = 'Task 1';
    const task2 = 'Task 2';
    
    cy.createProject(project1);
    cy.selectProject(project1);
    cy.addTask(task1);
    
    cy.createProject(project2);
    cy.selectProject(project2);
    cy.addTask(task2);
    
    // Switch back to project 1
    cy.selectProject(project1);
    cy.contains('[data-testid="task-item"]', task1).should('exist');
    cy.contains('[data-testid="task-item"]', task2).should('not.exist');
    
    // Switch to project 2
    cy.selectProject(project2);
    cy.contains('[data-testid="task-item"]', task2).should('exist');
    cy.contains('[data-testid="task-item"]', task1).should('not.exist');
  });

  it('should handle renaming a project', () => {
    const originalName = 'Original Name';
    const newName = 'New Name';
    
    cy.createProject(originalName);
    
    cy.contains('[data-testid="project-link"]', originalName)
      .find('[data-testid="project-edit"]')
      .click();
    
    cy.get('[data-testid="project-name-input"]').clear().type(newName);
    cy.get('[data-testid="project-name-submit"]').click();
    
    // Old name should be gone, new name should exist
    cy.contains('[data-testid="project-link"]', originalName).should('not.exist');
    cy.contains('[data-testid="project-link"]', newName).should('exist');
  });

  it('should show task count for each project', () => {
    const projectName = 'Project with tasks';
    const tasks = ['Task 1', 'Task 2', 'Task 3'];
    
    cy.createProject(projectName);
    cy.selectProject(projectName);
    
    tasks.forEach((task) => {
      cy.addTask(task);
    });
    
    // Project should show task count
    cy.contains('[data-testid="project-link"]', projectName)
      .find('[data-testid="project-count"]')
      .should('contain', tasks.length);
  });

  it('should handle multiple project operations', () => {
    const projects = ['Work', 'Personal', 'Shopping'];
    
    // Create projects
    projects.forEach((project) => {
      cy.createProject(project);
    });
    
    // Add tasks to each
    projects.forEach((project) => {
      cy.selectProject(project);
      cy.addTask(`Task for ${project}`);
    });
    
    // Verify all projects exist with tasks
    projects.forEach((project) => {
      cy.selectProject(project);
      cy.contains('[data-testid="task-item"]', `Task for ${project}`).should('exist');
    });
  });

  it('should handle error when deleting default project', () => {
    // Attempt to delete a default project (should fail gracefully)
    cy.contains('[data-testid="project-link"]', 'Today')
      .parent()
      .find('[data-testid="project-delete"]')
      .should('not.exist');
  });
});
