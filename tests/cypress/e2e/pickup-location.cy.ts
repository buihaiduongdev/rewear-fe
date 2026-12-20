// Uses the local seeded backend; no API mocks or external carrier calls.
describe('Shop pickup address', () => {
  const api = Cypress.expose('apiUrl') as string;
  const email = 'little-wardrobe.demo@seed.rewear.test';

  const login = () => {
    cy.visit('/login');
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type('RewearSeed123!', { log: false });
    cy.get('form').contains('button', 'Sign in').click();
    cy.location('pathname', { timeout: 60000 }).should('not.eq', '/login');
    cy.visit('/selling/pickup');
    cy.contains('button', 'Save pickup address', { timeout: 15000 }).should(
      'be.visible',
    );
    cy.get('input[name="contactName"]', { timeout: 15000 }).should(
      'not.be.disabled',
    );
  };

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

  const chooseAddress = () => {
    selectDivision('Province / City', 0);
    selectDivision('District', 0);
    selectDivision('Ward / Commune', 0);
  };

  it('validates, resets district/ward, saves and edits the shop pickup address on mobile and keeps contact data private', () => {
    let token = '';
    let shopId = '';
    cy.request({
      method: 'POST',
      url: `${api}/auth/login`,
      body: { email, password: 'RewearSeed123!' },
      log: false,
    }).then(({ body }) => {
      token = body.data.accessToken;
      cy.request({
        url: `${api}/shops/me`,
        headers: { Authorization: `Bearer ${token}` },
        log: false,
      }).then(({ body: shopMe }) => {
        shopId = shopMe.data.shopId;
      });
    });

    login();
    cy.viewport(390, 912);
    cy.get('input[name="contactName"]').clear().type('  Shop pickup QA  ');
    cy.get('input[name="phone"]').clear().type('0912345678');
    cy.get('input[name="addressLine1"]').clear().type('45 Test Street');

    cy.intercept('PUT', '**/api/shipping/shops/*/pickup-location').as('save');

    chooseAddress();
    selectDivision('Province / City', 1);
    cy.get('input[aria-label="District"]').should('have.value', '');
    cy.get('input[aria-label="Ward / Commune"]').should('have.value', '');
    selectDivision('District', 1);
    selectDivision('Ward / Commune', 0);

    cy.contains('button', 'Save pickup address')
      .should('not.be.disabled')
      .click();

    let locationId = '';
    cy.wait('@save').then(({ response }) => {
      expect(response?.statusCode).to.equal(200);
      expect(response!.body.data.location.contactName).to.equal(
        'Shop pickup QA',
      );
      locationId = response!.body.data.location.id;
    });

    cy.reload();
    cy.get('input[name="contactName"]', { timeout: 15000 }).should(
      'have.value',
      'Shop pickup QA',
    );
    cy.get('input[name="addressLine1"]').clear().type('46 Test Street');
    cy.contains('button', 'Save pickup address').click({ force: true });
    cy.wait('@save').then(({ response }) =>
      expect(response!.body.data.location.id).to.equal(locationId),
    );

    cy.reload();
    cy.get('input[name="addressLine1"]', { timeout: 15000 }).should(
      'have.value',
      '46 Test Street',
    );
    cy.window().its('innerWidth').should('eq', 390);
    cy.document().then((doc) =>
      expect(doc.documentElement.scrollWidth).to.be.at.most(
        doc.documentElement.clientWidth,
      ),
    );

    cy.then(() =>
      cy
        .request({ url: `${api}/shops/${shopId}`, log: false })
        .then(({ body }) => {
          expect(JSON.stringify(body.data)).not.to.contain('Shop pickup QA');
          expect(body.data).not.to.have.property('pickupLocation');
        }),
    );
  });
});
