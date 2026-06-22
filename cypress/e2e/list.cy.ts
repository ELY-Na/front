describe('Sessions list', () => {

  function login(admin: boolean) {
   //🔥 INTERCEPT AVANT VISIT
    cy.intercept('POST', '/api/auth/login', {
      body: {
        id: 1,
        username: 'admin',
        firstName: 'Admin',
        lastName: 'User',
        admin
      }
    }).as('login');

    // LOGIN
    cy.visit('/login');

    cy.get('input[formControlName=email]')
      .type('admin@test.com');

    cy.get('input[formControlName=password]')
      .type('test!1234');

    // 🔥 CLIQUE SUBMIT (IMPORTANT)
    cy.get('button[type=submit]').click();

  }

  function mockSessions() {
    cy.intercept('GET', '/api/session', [
      {
        id: 1,
        name: 'Yoga Débutant',
        description: 'Cours débutant',
        teacher_id: 1,
        users: [],
        date: '2026-10-01'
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
  }

  it('should display create button for admin', () => {
    mockSessions();
    login(true);

    cy.wait('@sessions');

    cy.get('.createButton').should('exist');
    cy.wait(2000);

  });


  it('should not display create button for non admin', () => {
    mockSessions();
    login(false);

    cy.wait('@sessions');

    cy.get('.createButton').should('not.exist');
  });

});