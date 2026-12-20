import type { ProductControllerFindAll200 } from '@/shared/api/models';

// Requires the real backend and the marketplace seed.
// Intercepts observe requests; they never stub a response.
describe('Public Home with seeded PostgreSQL data', () => {
  beforeEach(() => {
    cy.intercept(
      {
        method: 'GET',
        pathname: '/api/products',
        query: { page: /^\d+$/ },
      },
      (req) => {
        delete req.headers['if-none-match'];
        req.continue();
      },
    ).as('catalog');
    cy.visit('/');
    cy.wait('@catalog').then(({ response }) => {
      expect(response?.statusCode).to.equal(200);
      const catalog = response?.body as ProductControllerFindAll200;
      expect(
        catalog.data.meta.totalItems,
        'run the marketplace seed first',
      ).to.be.greaterThan(12);
    });
    cy.get('#new-arrivals article').should('have.length.greaterThan', 0);
  });

  it('opens product detail from the home catalog card', () => {
    cy.get('@catalog').then(({ response }) => {
      const product = (response!.body as ProductControllerFindAll200).data
        .data[0];
      cy.get('#new-arrivals article')
        .first()
        .within(() => {
          cy.contains(product.title!).should('be.visible');
          cy.get(`a[href="/products/${product.id}"]`).first().click();
        });
      cy.location('pathname', { timeout: 30000 }).should(
        'eq',
        `/products/${product.id}`,
      );
      cy.contains('h1', product.title!).should('be.visible');
    });
  });

  it('searches, shows empty results, and clears filters on /products', () => {
    cy.get('@catalog').then(({ response }) => {
      const title = (response!.body as ProductControllerFindAll200).data.data[0]
        .title!;
      const keyword = title.split(/\s+/)[0].toLowerCase();
      cy.get('form[aria-label="Search clothing"] input')
        .filter(':visible')
        .first()
        .type(`${keyword}{enter}`);
      cy.wait('@catalog').then(({ request, response: searchRes }) => {
        expect(request.query.search).to.equal(keyword);
        const { data: items } = (searchRes!.body as ProductControllerFindAll200)
          .data;
        expect(items.length).to.be.greaterThan(0);
        expect(
          items.every((item) => item.title?.toLowerCase().includes(keyword)),
        ).to.equal(true);
      });
      cy.location('search').should(
        'include',
        `search=${encodeURIComponent(keyword)}`,
      );
    });
    cy.visit('/products?search=no-such-piece-982746');
    cy.contains('No pieces found', { timeout: 15000 }).should('be.visible');
    cy.visit('/');
    cy.get('#new-arrivals article').should('have.length.greaterThan', 0);
  });

  it('filters by category and shop, and paginates on /products', () => {
    cy.contains('[aria-label="Filter by category"] button', 'Tops').click();
    cy.wait('@catalog').then(({ response }) => {
      const { data: items } = (response!.body as ProductControllerFindAll200)
        .data;
      expect(items.length).to.be.greaterThan(0);
      expect(items.every(({ category }) => category?.name === 'Tops')).to.equal(
        true,
      );
    });
    cy.get('section[aria-labelledby="shops-title"] article')
      .first()
      .find('h3')
      .invoke('text')
      .then((shopName) => {
        cy.get('section[aria-labelledby="shops-title"] article')
          .first()
          .contains('button', 'Explore shop')
          .scrollIntoView()
          .click({ force: true });
        cy.location('search').should('include', 'shopId=');
        cy.location('search').should('not.include', 'page=2');
        cy.contains(shopName).should('be.visible');
      });
    cy.contains('#new-arrivals a', 'Browse all clothing')
      .scrollIntoView()
      .click({ force: true });
    cy.location('pathname', { timeout: 30000 }).should('eq', '/products');
    cy.get('button[aria-label="Next"]', { timeout: 30000 }).then(($btn) => {
      if (!$btn.is(':disabled')) {
        cy.wrap($btn).scrollIntoView().click({ force: true });
        cy.location('search').should('include', 'page=2');
      }
    });
  });

  it('opens and submits the mobile search without horizontal overflow', () => {
    cy.get('@catalog').then(({ response }) => {
      const title = (response!.body as ProductControllerFindAll200).data.data[0]
        .title!;
      const keyword = title.split(/\s+/)[0].toLowerCase();
      cy.viewport(390, 844);
      cy.get('button[aria-controls="mobile-search"]')
        .filter(':visible')
        .first()
        .click();
      cy.get('#mobile-search input')
        .filter(':visible')
        .first()
        .should('have.focus')
        .type(`${keyword}{enter}`);
      cy.wait('@catalog');
      cy.get('#mobile-search').should('not.be.visible');
      cy.location('search').should(
        'include',
        `search=${encodeURIComponent(keyword)}`,
      );
      cy.document().then((document) => {
        expect(document.documentElement.scrollWidth).to.be.at.most(
          document.documentElement.clientWidth,
        );
      });
      cy.viewport(768, 1024);
      cy.get('button[aria-controls="mobile-search"]')
        .filter(':visible')
        .first()
        .click();
      cy.get('#mobile-search input')
        .filter(':visible')
        .first()
        .should('have.focus');
      cy.document().then((document) => {
        expect(document.documentElement.scrollWidth).to.be.at.most(
          document.documentElement.clientWidth,
        );
      });
    });
  });
});
