// Runs against the local seeded environment.
describe('Delivery address from checkout', () => {
  const selectDivision = (label: string, index = 0) => {
    cy.get(`input[aria-label="${label}"]`)
      .should('not.be.disabled')
      .closest('[data-slot="input-group"]')
      .then(($group) => {
        const clearBtn = $group.find('[data-slot="combobox-clear"]');
        if (clearBtn.length) {
          cy.wrap(clearBtn).click({ force: true });
          cy.get(`input[aria-label="${label}"]`).should('have.value', '');
          cy.wait(200);
        }
      });
    cy.get(`input[aria-label="${label}"]`)
      .closest('[data-slot="input-group"]')
      .find('[data-slot="input-group-button"]')
      .should('be.visible')
      .click({ force: true });
    cy.get('[data-slot="combobox-item"]', { timeout: 15000 })
      .eq(index)
      .click({ force: true });
    cy.wait(150);
  };

  it('validates, resets the ward after changing province, saves, and snapshots the new address', () => {
    const api = Cypress.expose('apiUrl') as string;
    const email = 'second-story-staff.demo@seed.rewear.test';
    const name = `QA recipient ${Date.now()}`;
    let token = '';
    cy.request({
      method: 'POST',
      url: `${api}/auth/login`,
      body: {
        email,
        password: 'RewearSeed123!',
      },
      log: false,
    }).then(({ body }) => {
      token = body.data.accessToken;
      const headers = { Authorization: `Bearer ${token}` };
      cy.request({ url: `${api}/user-addresses`, headers, log: false }).then(
        ({ body: addresses }) => {
          (addresses.data as Array<{ id: string }>).forEach((addr) =>
            cy.request({
              method: 'DELETE',
              url: `${api}/user-addresses/${addr.id}`,
              headers,
              log: false,
            }),
          );
        },
      );
      cy.request({ url: `${api}/products`, log: false }).then(
        ({ body: catalog }) => {
          cy.request({
            method: 'PUT',
            url: `${api}/cart/items/${catalog.data.data.find((product: { sellerUserId: string | null }) => product.sellerUserId !== body.data.user.id).id}`,
            headers,
            body: {},
            log: false,
          });
        },
      );
    });
    cy.visit('/login');
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type('RewearSeed123!', { log: false });
    cy.get('form').contains('button', 'Sign in').click();
    cy.location('pathname', { timeout: 30000 }).should('not.eq', '/login');
    cy.visit('/checkout');
    cy.contains('No delivery address saved.', { timeout: 30000 }).should(
      'be.visible',
    );
    cy.get('select[aria-label="Delivery address"]').should('be.disabled');
    cy.contains('button', 'Add address').click({ force: true });
    let saves = 0;
    cy.intercept('POST', '**/api/user-addresses', (req) => {
      saves += 1;
      req.continue();
    }).as('save');
    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', 'Save address').click();
      cy.contains('Select a province or city.').should('be.visible');
      cy.then(() => expect(saves).to.equal(0));
      cy.get('input[name="recipientName"]').type(`  ${name}  `);
      cy.get('input[name="phone"]').type('invalid');
      cy.get('input[name="addressLine"]').type('Test delivery address');
    });
    selectDivision('Province / City', 0);
    selectDivision('District', 0);
    selectDivision('Ward / Commune', 0);
    selectDivision('Province / City', 1);
    cy.get('input[aria-label="District"]').should('have.value', '');
    cy.get('input[aria-label="Ward / Commune"]').should('have.value', '');
    selectDivision('District', 1);
    selectDivision('Ward / Commune', 0);
    cy.get('input[aria-label="Ward / Commune"]').should('not.have.value', '');
    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', 'Save address').click();
      cy.contains('Enter a valid phone number (8–15 digits).').should(
        'be.visible',
      );
      cy.then(() => expect(saves).to.equal(0));
      cy.get('input[name="phone"]').clear().type('0912345678');
      cy.get('input[name="isDefault"]').check({ force: true });
      cy.contains('button', 'Save address').should('not.be.disabled').click();
    });
    cy.wait('@save').then(({ response }) => {
      expect(response?.statusCode).to.equal(201);
      const address = response!.body.data;
      expect(address.recipientName).to.equal(name);
      cy.get('[role="dialog"]').should('not.exist');
      cy.get('select[aria-label="Delivery address"]').should(
        'have.value',
        address.id,
      );
      cy.intercept('POST', '**/api/checkouts').as('reserve');
      cy.contains('button', 'Reserve items').click({ force: true });
      cy.wait('@reserve').then(({ response: checkout }) => {
        expect(checkout!.body.data.address.recipientName).to.equal(name);
        expect(
          checkout!.body.data.orders.every(
            (order: { address: { recipientName: string } }) =>
              order.address.recipientName === name,
          ),
        ).to.equal(true);
      });
      cy.get('button:not(.sr-only)')
        .contains('Cancel checkout')
        .click({ force: true });
      cy.location('pathname', { timeout: 15000 }).should('eq', '/cart');
      cy.then(() =>
        cy.request({
          method: 'DELETE',
          url: `${api}/user-addresses/${address.id}`,
          headers: { Authorization: `Bearer ${token}` },
          log: false,
        }),
      );
    });
  });
});
