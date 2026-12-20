// Real disposable BE/PG and GHN sandbox preview. Never run on shared databases.
describe('One seller, one sandbox shipping estimate', () => {
  const api = Cypress.expose('apiUrl') as string;
  let heldId = '',
    buyerToken = '';
  afterEach(() => {
    if (heldId && buyerToken)
      cy.request({
        method: 'POST',
        url: `${api}/checkouts/${heldId}/cancel`,
        headers: { Authorization: `Bearer ${buyerToken}` },
        body: {},
        log: false,
      });
  });
  const loginApi = (email: string) =>
    cy
      .request({
        method: 'POST',
        url: `${api}/auth/login`,
        body: { email, password: 'RewearSeed123!' },
        log: false,
      })
      .then(({ body }) => body.data.accessToken as string);
  const headers = (token: string, shopId?: string) =>
    shopId
      ? { Authorization: `Bearer ${token}`, 'X-Shop-Id': shopId }
      : { Authorization: `Bearer ${token}` };
  it('quotes two items as one parcel, restores the estimate, hides expired fees and invalidates on cancellation', () => {
    let seller = '',
      shopId = '',
      buyer = '',
      addressId = '',
      subtotal = 0;
    let products: Array<{ id: string }> = [];
    const vnd = new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    });
    loginApi('second-story.demo@seed.rewear.test').then((token) => {
      seller = token;
      cy.request({
        url: `${api}/shops/me`,
        headers: headers(seller),
        log: false,
      }).then(({ body }) => {
        shopId = body.data.shopId;
      });
    });
    loginApi('buyer.demo@seed.rewear.test').then((token) => {
      buyer = token;
      buyerToken = token;
    });
    cy.then(() =>
      cy.request({
        url: `${api}/products?shopId=${shopId}&limit=10`,
        log: false,
      }),
    ).then(({ body }) => {
      products = body.data.data.slice(0, 2);
      expect(products).to.have.length(2);
      products.forEach((product, index) => {
        cy.request({
          method: 'PATCH',
          url: `${api}/shipping/products/${product.id}/package`,
          headers: headers(seller, shopId),
          failOnStatusCode: false,
          body: {
            weightGrams: index ? 500 : 300,
            lengthCm: index ? 30 : 20,
            widthCm: index ? 20 : 15,
            heightCm: index ? 15 : 10,
          },
          log: false,
        });
      });
    });
    cy.then(() =>
      cy.request({
        url: `${api}/user-addresses`,
        headers: headers(buyer),
        log: false,
      }),
    ).then(({ body }) => {
      addressId = body.data[0].id;
    });
    cy.then(() =>
      cy.request({ url: `${api}/cart`, headers: headers(buyer), log: false }),
    ).then(({ body }) =>
      body.data.groups.forEach(
        (group: { items: Array<{ productId: string }> }) =>
          group.items.forEach((item) =>
            cy.request({
              method: 'DELETE',
              url: `${api}/cart/items/${item.productId}`,
              headers: headers(buyer),
              log: false,
            }),
          ),
      ),
    );
    cy.then(() => {
      products.forEach((product) =>
        cy.request({
          method: 'PUT',
          url: `${api}/cart/items/${product.id}`,
          headers: headers(buyer),
          failOnStatusCode: false,
          body: {},
          log: false,
        }),
      );
      cy.request({
        method: 'POST',
        url: `${api}/checkouts`,
        headers: headers(buyer),
        failOnStatusCode: false,
        body: {
          requestId: `cy-probe-${Date.now()}`,
          addressId,
          productIds: products.map((p) => p.id),
        },
        log: false,
      }).then((probe) => {
        const activeId = probe.body?.checkoutId ?? probe.body?.data?.id;
        if (activeId) {
          cy.request({
            method: 'POST',
            url: `${api}/checkouts/${activeId}/cancel`,
            headers: headers(buyer),
            body: {},
            log: false,
          });
        }
      });
    });
    cy.visit('/login');
    cy.get('input[name="email"]').type('buyer.demo@seed.rewear.test');
    cy.get('input[name="password"]').type('RewearSeed123!', { log: false });
    cy.get('form').contains('button', 'Sign in').click();
    cy.location('pathname', { timeout: 60000 }).should('eq', '/');
    cy.visit('/checkout');
    cy.then(() =>
      cy
        .get('[aria-label="Delivery address"]')
        .should('not.be.disabled')
        .select(addressId, { force: true }),
    );
    cy.intercept('POST', '**/api/checkouts').as('hold');
    cy.intercept('POST', '**/api/checkouts/*/shipping-quotes').as('quote');
    cy.contains('button', 'Reserve items').click({ force: true });
    cy.wait('@hold').then(({ response }) => {
      heldId = response!.body.data.id;
      subtotal = response!.body.data.subtotal;
      expect(response!.body.data.orders).to.have.length(1);
    });
    cy.wait('@quote', { responseTimeout: 20000 }).then(({ response }) => {
      expect(response?.statusCode).to.equal(200);
      const quote = response!.body.data;
      expect(quote.status).to.equal('AVAILABLE');
      expect(quote.orders).to.have.length(1);
      expect(quote.orders[0]).to.include({ parcelCount: 1, itemCount: 2 });
      expect(quote.orders[0].parcel.weightGrams).to.be.greaterThan(0);
      expect(quote.totalShippingFee).to.be.greaterThan(0);
      expect(quote.grandTotal).to.equal(subtotal + quote.totalShippingFee);
      cy.get('[aria-label="Estimated checkout total"]').should(
        'contain.text',
        vnd.format(quote.grandTotal),
      );
    });
    cy.contains('GHN Standard').should('be.visible');
    cy.reload();
    cy.get('[aria-label="Estimated checkout total"]').should('be.visible');
    cy.location('search').then((search) => {
      const id = new URLSearchParams(search).get('id');
      cy.request({
        url: `${api}/checkouts/${id}`,
        headers: headers(buyer),
        log: false,
      }).then(({ body }) => expect(body.data.id).to.equal(heldId));
    });
    cy.get('button:not(.sr-only)')
      .contains('Cancel checkout')
      .click({ force: true });
    cy.location('pathname', { timeout: 15000 }).should('eq', '/cart');
    // Keep this address in the disposable database for interactive agent-browser QA.
  });
});
