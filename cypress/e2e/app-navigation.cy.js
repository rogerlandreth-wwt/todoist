describe('App Navigation', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should load the app successfully', () => {
    cy.get('[data-testid="application"]').should('exist');
  });

  it('should display the header', () => {
    cy.get('[data-testid="header"]').should('exist');
  });

  it('should display the sidebar', () => {
    cy.get('[data-testid="sidebar"]').should('exist');
  });

  it('should display the main content area', () => {
    cy.get('[data-testid="content"]').should('exist');
  });

  it('should toggle dark mode', () => {
    const app = cy.get('[data-testid="application"]');
    
    // Initially should not have darkmode class
    app.should('not.have.class', 'darkmode');
    
    // Toggle dark mode
    cy.toggleDarkMode();
    
    // Should now have darkmode class
    app.should('have.class', 'darkmode');
    
    // Toggle back
    cy.toggleDarkMode();
    
    // Should not have darkmode class
    app.should('not.have.class', 'darkmode');
  });

  it('should display default projects in sidebar', () => {
    cy.get('[data-testid="sidebar"]').within(() => {
      cy.contains('Inbox').should('exist');
      cy.contains('Today').should('exist');
      cy.contains('Next 7 Days').should('exist');
    });
  });

  it('should navigate between default projects', () => {
    cy.contains('[data-testid="project-link"]', 'Today').click();
    cy.get('[data-testid="content"]').should('exist');
    
    cy.contains('[data-testid="project-link"]', 'Next 7 Days').click();
    cy.get('[data-testid="content"]').should('exist');
  });
});
