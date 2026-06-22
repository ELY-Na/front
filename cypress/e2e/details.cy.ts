describe(' Detail spec', () => {

  it('should display session details', () => {

    // LOGIN
    cy.intercept('POST', '/api/auth/login', {
      body: {
        id: 1,
        username: 'user',
        firstName: 'John',
        lastName: 'Doe',
        admin: false
      }
    }).as('login');

    cy.intercept('GET', '/api/session*', [
      {
        id: 1,
        name: 'Yoga Débutant',
        description: 'Cours débutant',
        teacher_id: 1,
        users: [],
        date: '2026-10-01',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]).as('sessions');

    cy.visit('/login');

    cy.get('input[formControlName=email]')
      .type('user@test.com');

    cy.get('input[formControlName=password]')
      .type('test!1234');

    cy.get('button[type=submit]').click();

    cy.wait('@sessions');

    // DETAIL SESSION
    cy.intercept('GET', '/api/session/1', {
      id: 1,
      name: 'Yoga Débutant',
      description: 'Cours débutant',
      teacher_id: 1,
      users: [],
      date: '2026-10-01',
      createdAt: new Date(),
      updatedAt: new Date()
    }).as('detail');

    cy.intercept('GET', '/api/teacher/1', {
      id: 1,
      firstName: 'Hélène',
      lastName: 'THIERCELIN'
    }).as('teacher');

    cy.get('[data-testid="detail-btn-1"]').click();

    cy.wait('@detail');
    cy.wait('@teacher');

    cy.contains('Yoga Débutant').should('exist');

    cy.contains('Cours débutant').should('exist');

    cy.contains('Hélène').should('exist');
  });

  it('should delete session and redirect to sessions list', () => {
// LOGIN
    cy.intercept('POST', '/api/auth/login', {
      body: {
        id: 1,
        username: 'user',
        firstName: 'John',
        lastName: 'Doe',
        admin: true
      }
    }).as('login');

    cy.intercept('GET', '/api/session*', [
      {
        id: 1,
        name: 'Yoga Débutant',
        description: 'Cours débutant',
        teacher_id: 1,
        users: [],
        date: '2026-10-01',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        name: 'Yoga Avancé',
        description: 'Cours avancé',
        teacher_id: 1,
        users: [],
        date: '2026-10-02'
      }
    ]).as('sessions');

    cy.visit('/login');

    cy.get('input[formControlName=email]')
      .type('user@test.com');

    cy.get('input[formControlName=password]')
      .type('test!1234');

    cy.get('button[type=submit]').click();

    cy.wait('@sessions');

    // DETAIL SESSION
    cy.intercept('GET', '/api/session/1', {
      id: 1,
      name: 'Yoga Débutant',
      description: 'Cours débutant',
      teacher_id: 1,
      users: [],
      date: '2026-10-01',
      createdAt: new Date(),
      updatedAt: new Date()
    }).as('detail');

    cy.intercept('GET', '/api/teacher/1', {
      id: 1,
      firstName: 'Hélène',
      lastName: 'THIERCELIN'
    }).as('teacher');

    cy.wait(2000);

    cy.get('[data-testid="detail-btn-1"]').click();

    cy.wait('@detail');
    cy.wait('@teacher');

    cy.intercept('DELETE', '/api/session/1', {}).as('deleteSession');

    cy.intercept('GET', '/api/session', [
      {
        id: 2,
        name: 'Yoga Avancé',
        description: 'Cours avancé',
        teacher_id: 1,
        users: [],
        date: '2026-10-02'
      }
    ]).as('sessionsAfterDelete');

    cy.wait(1000);

    // Vérifie que le bouton existe
    cy.get('.delete-button')
      .should('exist');

    // Suppression
    cy.get('.delete-button')
      .click();

    cy.wait('@deleteSession');
    cy.wait('@sessionsAfterDelete');

    cy.contains('Yoga Débutant').should('not.exist');
    cy.contains('Yoga Avancé').should('exist');

    // Retour à la liste
    cy.url().should('include', '/sessions');
  });

});