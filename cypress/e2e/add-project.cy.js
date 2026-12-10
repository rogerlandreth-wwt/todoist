describe('Add Project', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should display the add project input field', () => {
    cy.get('[data-testid="add-project-input"]').should('exist');
  });

  it('should create a new project', () => {
    const projectName = 'Work';
    
    cy.createProject(projectName);
    cy.contains('[data-testid="project-link"]', projectName).should('exist');
  });

  it('should create multiple projects', () => {
    const projects = ['Work', 'Personal', 'Shopping'];
    
    projects.forEach((project) => {
      cy.createProject(project);
      cy.contains('[data-testid="project-link"]', project).should('exist');
    });
  });

  it('should navigate to newly created project', () => {
    const projectName = 'New Project';
    
    cy.createProject(projectName);
    cy.selectProject(projectName);
    
    // Verify we're on the new project
    cy.get('[data-testid="content"]').should('exist');
  });

  it('should add tasks to custom project', () => {
    const projectName = 'Work';
    const taskName = 'Complete report';
    
    cy.createProject(projectName);
    cy.selectProject(projectName);
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });

  it('should clear input after creating a project', () => {
    cy.createProject('Test Project');
    cy.get('[data-testid="add-project-input"]').should('have.value', '');
  });

  it('should handle special characters in project names', () => {
    const projectName = 'Project @#$% & Co.';
    
    cy.createProject(projectName);
    cy.contains('[data-testid="project-link"]', projectName).should('exist');
  });

  it('should handle very long project names', () => {
    const projectName = 'This is a very long project name that should still be displayed correctly';
    
    cy.createProject(projectName);
    cy.contains('[data-testid="project-link"]', projectName).should('exist');
  });

  it('should handle empty project submission gracefully', () => {
    // Attempt to submit empty project
    cy.get('[data-testid="add-project-submit"]').click();
    
    // App should still be functional
    cy.get('[data-testid="application"]').should('exist');
  });
});
