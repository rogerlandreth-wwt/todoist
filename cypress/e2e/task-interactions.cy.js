describe('Task Interactions', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('[data-testid="project-link"]', 'Today').click();
  });

  it('should display task checkbox', () => {
    const taskName = 'Test task';
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-checkbox"]')
      .should('exist');
  });

  it('should complete a task', () => {
    const taskName = 'Complete task';
    cy.addTask(taskName);
    
    cy.completeTask(taskName);
    
    // Task should be marked as completed
    cy.contains('[data-testid="task-item"]', taskName)
      .should('have.class', 'completed');
  });

  it('should uncomplete a task', () => {
    const taskName = 'Uncomplete task';
    cy.addTask(taskName);
    cy.completeTask(taskName);
    
    // Uncomplete the task
    cy.completeTask(taskName);
    
    // Task should no longer be marked as completed
    cy.contains('[data-testid="task-item"]', taskName)
      .should('not.have.class', 'completed');
  });

  it('should archive a task', () => {
    const taskName = 'Archive task';
    cy.addTask(taskName);
    
    cy.archiveTask(taskName);
    
    // Task should no longer be visible
    cy.contains('[data-testid="task-item"]', taskName).should('not.exist');
  });

  it('should display task date picker', () => {
    const taskName = 'Task with date';
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-date-picker"]')
      .should('exist');
  });

  it('should set task date', () => {
    const taskName = 'Task with date';
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-date-picker"]')
      .click();
    
    // Select a date from the date picker
    cy.get('[data-testid="date-picker-today"]').click();
    
    // Date should be set
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-date"]')
      .should('exist');
  });

  it('should display task priority options', () => {
    const taskName = 'Priority task';
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-priority"]')
      .should('exist');
  });

  it('should set task priority', () => {
    const taskName = 'High priority task';
    cy.addTask(taskName);
    
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-priority"]')
      .click();
    
    cy.get('[data-testid="priority-high"]').click();
    
    // Priority should be set
    cy.contains('[data-testid="task-item"]', taskName)
      .find('[data-testid="task-priority"]')
      .should('have.class', 'priority-high');
  });

  it('should handle completing multiple tasks', () => {
    const tasks = ['Task 1', 'Task 2', 'Task 3'];
    
    tasks.forEach((task) => {
      cy.addTask(task);
    });
    
    tasks.forEach((task) => {
      cy.completeTask(task);
      cy.contains('[data-testid="task-item"]', task)
        .should('have.class', 'completed');
    });
  });

  it('should handle archiving multiple tasks', () => {
    const tasks = ['Archive 1', 'Archive 2', 'Archive 3'];
    
    tasks.forEach((task) => {
      cy.addTask(task);
    });
    
    tasks.forEach((task) => {
      cy.archiveTask(task);
    });
    
    // All tasks should be archived
    tasks.forEach((task) => {
      cy.contains('[data-testid="task-item"]', task).should('not.exist');
    });
  });
});
