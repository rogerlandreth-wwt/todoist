// Cypress E2E support file
// This file is processed and loaded automatically before your test files

// Stub Firebase to prevent real API calls
cy.stub(window, 'firebase', {
  firestore: cy.stub().returns({
    collection: cy.stub().returns({
      where: cy.stub().returnsThis(),
      onSnapshot: cy.stub().returns(() => {}),
      get: cy.stub().resolves({ docs: [] }),
      add: cy.stub().resolves({ id: 'test-id' }),
      doc: cy.stub().returnsThis(),
      update: cy.stub().resolves(),
      delete: cy.stub().resolves(),
    }),
  }),
});

// Disable uncaught exception handling for Firebase errors
Cypress.on('uncaught:exception', (err) => {
  // Ignore Firebase initialization errors
  if (err.message.includes('firebase') || err.message.includes('Firebase')) {
    return false;
  }
  return true;
});
