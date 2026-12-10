describe('Add Task', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should display the add task input field', () => {
    cy.get('[data-testid="add-task-input"]').should('exist');
  });

  it('should add a task to TODAY', () => {
    const taskName = 'Buy groceries';
    
    cy.contains('[data-testid="project-link"]', 'Today').click();
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });

  it('should add a task to NEXT_7', () => {
    const taskName = 'Plan weekend trip';
    
    cy.contains('[data-testid="project-link"]', 'Next 7 Days').click();
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });

  it('should add a task to Inbox', () => {
    const taskName = 'Review project proposal';
    
    cy.contains('[data-testid="project-link"]', 'Inbox').click();
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });

  it('should add multiple tasks', () => {
    const tasks = ['Task 1', 'Task 2', 'Task 3'];
    
    cy.contains('[data-testid="project-link"]', 'Today').click();
    
    tasks.forEach((task) => {
      cy.addTask(task);
      cy.contains('[data-testid="task-item"]', task).should('exist');
    });
  });

  it('should clear input after adding a task', () => {
    cy.addTask('Test task');
    cy.get('[data-testid="add-task-input"]').should('have.value', '');
  });

  it('should handle empty task submission gracefully', () => {
    // Attempt to submit empty task
    cy.get('[data-testid="add-task-submit"]').click();
    
    // App should still be functional
    cy.get('[data-testid="application"]').should('exist');
  });

  it('should handle special characters in task names', () => {
    const taskName = 'Buy @#$% items & stuff!';
    
    cy.addTask(taskName);
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });

  it('should handle very long task names', () => {
    const taskName = 'This is a very long task name that should still be displayed correctly in the task list without breaking the layout or causing any visual issues';
    
    cy.addTask(taskName);
    cy.contains('[data-testid="task-item"]', taskName).should('exist');
  });
});
