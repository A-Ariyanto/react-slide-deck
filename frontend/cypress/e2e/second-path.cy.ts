/// <reference types="cypress" />

describe("Second path", () => {
  it("handles auth errors and protected-route redirection", () => {
    // Feature 1: Invalid login shows global error popup and can be dismissed.
    cy.visit("/");
    cy.contains("button", "Login").click();
    cy.contains("label", "Email").find("input").type("invalid-user@example.com");
    cy.contains("label", "Password").find("input").type("wrong-password");
    cy.contains("button", "Login").click();

    cy.get('[role="alert"]').should("be.visible");
    cy.get('button[aria-label="Close error message"]').click();
    cy.get('[role="alert"]').should("not.exist");

    // Feature 2: Unauthenticated user cannot access protected dashboard route.
    cy.visit("/dashboard");
    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Welcome to Presto").should("be.visible");
  });
});
