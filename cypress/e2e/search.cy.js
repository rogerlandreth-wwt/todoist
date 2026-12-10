describe('Search Functionality', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('[data-testid="project-link"]', 'Today').click();
  });

  it('should display search input', () => {
    cy.get('[data-testid="search-input"]').should('exist');
  });

  it('should search for tasks by name', () => {
    const tasks = ['Buy groceries', 'Call mom', 'Buy milk'];
    
    tasks.forEach((task) => {
      cy.addTask(task);
    });
    
    cy.searchTasks('Buy');
    
    // Should show tasks matching search term
    cy.contains('[data-testid="task-item"]', 'Buy groceries').should('exist');
    cy.contains('[data-testid="task-item"]', 'Buy milk').should('exist');
  });

  it('should filter tasks based on search term', () => {
    const tasks = ['Buy groceries', 'Call mom', 'Buy milk'];
    
    tasks.forEach((task) => {
      cy.addTask(task);
    });
    
    cy.searchTasks('Call');
    
    // Should only show matching task
    cy.contains('[data-testid="task-item"]', 'Call mom').should('exist');
    cy.contains('[data-testid="task-item"]', 'Buy groceries').should('not.exist');
  });

  it('should handle case-insensitive search', () => {
    cy.addTask('Buy Groceries');
    
    cy.searchTasks('buy');
    
    cy.contains('[data-testid="task-item"]', 'Buy Groceries').should('exist');
  });

  it('should handle search with special characters', () => {
    cy.addTask('Buy @#$% items');
    
    cy.searchTasks('@#$%');
    
    cy.contains('[data-testid="task-item"]', 'Buy @#$% items').should('exist');
  });

  it('should show no results for non-matching search', () => {
    cy.addTask('Buy groceries');
    
    cy.searchTasks('xyz123');
    
    // Should not show any tasks
    cy.get('[data-testid="task-item"]').should('not.exist');
  });

  it('should clear search results', () => {
    const tasks = ['Buy groceries', 'Call mom'];
    
    tasks.forEach((task) => {
      cy.addTask(task);
    });
    
    cy.searchTasks('Buy');
    cy.contains('[data-testid="task-item"]', 'Buy groceries').should('exist');
    
    // Clear search
    cy.get('[data-testid="search-clear"]').click();
    
    // Should show all tasks again
    tasks.forEach((task) => {
      cy.contains('[data-testid="task-item"]', task).should('exist');
    });
  });

  it('should search across all projects', () => {
    cy.createProject('Work');
    
    cy.contains('[data-testid="project-link"]', 'Today').click();
    cy.addTask('Personal task');
    
    cy.selectProject('Work');
    cy.addTask('Work task');
    
    cy.searchTasks('task');
    
    // Should find tasks from both projects
    cy.contains('[data-testid="task-item"]', 'Personal task').should('exist');
    cy.contains('[data-testid="task-item"]', 'Work task').should('exist');
  });

  it('should handle empty search gracefully', () => {
    cy.addTask('Test task');
    
    cy.get('[data-testid="search-input"]').type('');
    cy.get('[data-testid="search-submit"]').click();
    
    // Should show all tasks
    cy.contains('[data-testid="task-item"]', 'Test task').should('exist');
  });
});
