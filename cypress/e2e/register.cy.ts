// describe('Register spec', () => {
//   it ('Register successfull', () => {
//     cy.visit('/register')
    
//     cy.intercept('POST', '/api/auth/register', {
//       body: {
//         firstName: 'firstName',
//         lastName: 'lastName',
//         email: 'email',
//         password: 'password',
//         admin: true
//       },
//     })

//     cy.intercept(
//       {
//         method: 'GET',
//         url: '/api/session',
//       },
//       []).as('session')
      
//     cy.get('input[formControlName=email]').type("yoga@studio.com")
//     cy.get('input[formControlName=password]').type("test!1234")
//     cy.get('input[formControlName=firstName]').type("John")
//     cy.get('input[formControlName=lastName]').type("Doe")

//     cy.get('button[type=submit]').click()
//   })
// });


describe('Register spec', () => {
  it('Register successfull', () => {
    cy.visit('/register')

    cy.intercept('POST', '/api/auth/register', {
      body: {
        id: 1,
        username: 'userName',
        firstName: 'firstName',
        lastName: 'lastName',
        admin: false
        // admin: false
      },
    })

    cy.intercept(
      {
        method: 'GET',
        url: '/api/login',
      },
      []).as('login')

    cy.get('input[formControlName=firstName]').type("John")
    cy.get('input[formControlName=lastName]').type("Doe")
    cy.get('input[formControlName=email]').type("yoga@studio.com")
    cy.get('input[formControlName=password]').type(`${"test!1234"}{enter}{enter}`)

    cy.url().should('include', '/login') 
  })


});