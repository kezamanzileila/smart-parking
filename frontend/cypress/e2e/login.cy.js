describe('Login Flow', () => {
    beforeEach(() => {
        cy.visit('/login');
    });

    it('should display login form', () => {
        cy.get('input[name="email"]').should('be.visible');
        cy.get('input[name="password"]').should('be.visible');
        cy.contains('Sign In').should('be.visible');
    });

    it('should show validation errors for empty fields', () => {
        cy.get('button[type="submit"]').click();
        // Add assertions for validation errors
    });

    it('should login successfully with valid credentials', () => {
        cy.get('input[name="email"]').type('driver@parking.com');
        cy.get('input[name="password"]').type('driver123');
        cy.get('button[type="submit"]').click();

        // Should redirect to dashboard
        cy.url().should('include', '/dashboard');
    });

    it('should show error for invalid credentials', () => {
        cy.get('input[name="email"]').type('wrong@email.com');
        cy.get('input[name="password"]').type('wrongpassword');
        cy.get('button[type="submit"]').click();

        // Should show error message
        cy.contains('Invalid credentials').should('be.visible');
    });
});
