describe('Create session', () => {

  it('should create a session and display it in sessions list', () => {

    // ==================================
    // LOGIN
    // ==================================

    cy.intercept('POST', '/api/auth/login', {
      body: {
        id: 1,
        username: 'admin',
        firstName: 'Admin',
        lastName: 'User',
        admin: true
      }
    }).as('login');

    // Liste initiale vide
    cy.intercept('GET', '/api/session*', []).as('sessions');

    cy.visit('/login');

    cy.get('input[formControlName=email]')
      .type('admin@test.com');

    cy.get('input[formControlName=password]')
      .type('test!1234');

    cy.get('button[type=submit]').click();

    cy.url().should('include', '/sessions');

    cy.wait('@sessions');

    // ==================================
    // TEACHERS
    // ==================================

    cy.intercept('GET', '/api/teacher*', [
      {
        id: 1,
        firstName: 'Hélène',
        lastName: 'THIERCELIN'
      }
    ]).as('teacher');

    // ==================================
    // CREATE SESSION
    // ==================================

    cy.intercept('POST', '/api/session*', {
      id: 1,
      name: 'Yoga Cypress',
      description: 'Cours de yoga',
      teacher_id: 1,
      users: [],
      date: '2026-10-01'
    }).as('createSession');

    // Après création, la liste contient la nouvelle session
    cy.intercept('GET', '/api/session*', [
      {
        id: 1,
        name: 'Yoga Cypress',
        description: 'Cours de yoga',
        teacher_id: 1,
        users: [],
        date: '2026-10-01',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]).as('sessionsAfterCreate');

    // ==================================
    // PAGE CREATE
    // ==================================

    cy.get('.createButton').click();

    cy.wait('@teacher');

    cy.get('input[formControlName=name]')
      .type('Yoga Cypress');

    cy.get('input[formControlName=date]')
      .type('2026-10-01');

    cy.get('textarea[formControlName=description]')
      .type('Cours de yoga');

    cy.get('mat-select').click();

    cy.get('mat-option')
      .first()
      .click();

    cy.get('button[type=submit]')
      .click();

    // ==================================
    // VERIFICATIONS
    // ==================================

    cy.wait('@createSession');

    cy.wait('@sessionsAfterCreate');

    cy.url().should('include', '/sessions');

    cy.contains('Yoga Cypress')
      .should('exist');

    cy.contains('Cours de yoga')
      .should('exist');
  });

});