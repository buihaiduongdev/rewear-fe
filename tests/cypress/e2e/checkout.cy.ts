// Requires the dedicated marketplace seed plus a delivery address for its buyer.
// All requests use the real app/backend; no responses are stubbed.
describe('Checkout reservations', () => {
  it('reserves, reloads without extending the deadline, cancels, and can reserve again', () => {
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
      cy.request({ url: `${api}/products`, log: false }).then(
        ({ body: catalog }) => {
          const productId = catalog.data.data[0].id as string;
          cy.request({
            method: 'PUT',
            url: `${api}/cart/items/${productId}`,
            headers,
            body: {},
            log: false,
          });
          cy.request({
            url: `${api}/user-addresses`,
            headers,
            log: false,
          }).then(({ body: addresses }) => {
            const addressId = addresses.data[0]?.id as string | undefined;
            if (addressId) {
              cy.request({
                method: 'POST',
                url: `${api}/checkouts`,
                headers,
                failOnStatusCode: false,
                body: {
                  requestId: `cy-probe-${Date.now()}`,
                  addressId,
                  productIds: [productId],
                },
                log: false,
              }).then((probe) => {
                const activeId = probe.body?.checkoutId ?? probe.body?.data?.id;
                if (activeId) {
                  cy.request({
                    method: 'POST',
                    url: `${api}/checkouts/${activeId}/cancel`,
                    headers,
                    body: {},
                    log: false,
                  });
                }
              });
            }
          });
        },
      );
    });
    cy.visit('/login');
    cy.get('input[name="email"]').type('buyer.demo@seed.rewear.test');
    cy.get('input[name="password"]').type('RewearSeed123!', { log: false });
    cy.get('form').contains('button', 'Sign in').click();
    cy.location('pathname', { timeout: 30000 }).should('eq', '/');
    cy.visit('/checkout');
    cy.get('select[aria-label="Delivery address"]').should('not.be.disabled');
    cy.intercept('POST', '**/api/checkouts').as('reserve');
    cy.contains('button', 'Reserve items').click({ force: true });
    cy.wait('@reserve').then(({ response }) => {
      expect(response?.statusCode).to.equal(200);
      const original = response!.body.data;
      expect(original.status).to.equal('HELD');
      cy.location('search').should('contain', original.id);
      cy.contains('button', 'Cancel checkout').should('be.visible');
      cy.intercept('GET', `**/api/checkouts/${original.id}`, (req) => {
        delete req.headers['if-none-match'];
        req.continue();
      }).as('reloadCheckout');
      cy.reload();
      cy.wait('@reloadCheckout').then(({ response: reloaded }) => {
        expect(reloaded!.body.data.expiresAt).to.equal(original.expiresAt);
      });
      cy.viewport(390, 912);
      cy.document().its('documentElement.scrollWidth').should('be.lte', 390);
      cy.viewport(1280, 900);
      cy.get('button:not(.sr-only)')
        .contains('Cancel checkout')
        .click({ force: true });
      cy.location('pathname', { timeout: 15000 }).should('eq', '/cart');
      cy.contains('button', 'Continue to checkout').click();
      cy.contains('button', 'Reserve items').click({ force: true });
      cy.wait('@reserve').then(({ response: repeated }) => {
        expect(repeated!.body.data.status).to.equal('HELD');
        expect(repeated!.body.data.id).not.to.equal(original.id);
      });
      cy.get('button:not(.sr-only)')
        .contains('Cancel checkout')
        .click({ force: true });
      cy.location('pathname', { timeout: 15000 }).should('eq', '/cart');
    });
  });
});
