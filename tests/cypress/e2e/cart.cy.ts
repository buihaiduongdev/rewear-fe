// Uses the dedicated seeded backend; no network responses are stubbed.
describe('Cart with the real backend', () => {
  it('signs in, adds a piece, shows it in the cart, and removes it', () => {
    const api = Cypress.expose('apiUrl') as string;
    cy.request({
      method: 'POST',
      url: `${api}/auth/login`,
      body: {
        email: 'buyer.demo@seed.rewear.test',
        password: 'RewearSeed123!',
      },
      log: false,
    }).then(({ body }) => {
      const headers = { Authorization: `Bearer ${body.data.accessToken}` };
      cy.request({ url: `${api}/cart`, headers, log: false }).then(
        ({ body: cart }) => {
          cart.data.groups.forEach(
            (group: { items: Array<{ productId: string }> }) =>
              group.items.forEach((item) =>
                cy.request({
                  method: 'DELETE',
                  url: `${api}/cart/items/${item.productId}`,
                  headers,
                  log: false,
                }),
              ),
          );
        },
      );
    });

    cy.visit('/login');
    cy.get('input[name="email"]').type('buyer.demo@seed.rewear.test');
    cy.get('input[name="password"]').type('RewearSeed123!', { log: false });
    cy.get('form').contains('button', 'Sign in').click();
    cy.location('pathname', { timeout: 30000 }).should('eq', '/');
    cy.get('#new-arrivals article a[href^="/products/"]', {
      timeout: 30000,
    })
      .first()
      .click();
    cy.location('pathname', { timeout: 30000 }).should(
      'match',
      /^\/products\/.+/,
    );
    cy.contains('button', 'Add to cart', { timeout: 30000 }).click();
    cy.contains('button', 'In cart', { timeout: 30000 }).should('be.visible');
    cy.visit('/cart');
    cy.location('pathname').should('eq', '/cart');
    cy.contains('h1', 'Your cart').should('be.visible');
    cy.contains('button', 'Remove', { timeout: 30000 }).click();
    cy.contains('Your cart is empty.', { timeout: 30000 }).should('be.visible');
  });
});
