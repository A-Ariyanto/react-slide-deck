/// <reference types="cypress" />

describe("Auth flow", () => {
  it("registers and reaches dashboard", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Register").should("be.visible");
    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E User");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Dashboard").should("be.visible");
    cy.contains("button", "Logout").should("be.visible");
  });

  it("logs in with valid credentials and reaches dashboard", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;
    const password = "Password123!";

    cy.visit("/");
    cy.contains("button", "Register").click();
    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Login");
    cy.contains("label", "Password").find("input").type(password);
    cy.contains("label", "Confirm Password").find("input").type(password);
    cy.contains("button", "Register").click();

    cy.contains("button", "Logout").click();
    cy.contains("h1", "Welcome to Presto").should("be.visible");

    cy.contains("button", "Login").click();
    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Password").find("input").type(password);
    cy.contains("button", "Login").click();

    cy.contains("h1", "Dashboard").should("be.visible");
    cy.contains("button", "Logout").should("be.visible");
  });

  it("shows and dismisses auth error popup", () => {
    cy.visit("/");
    cy.contains("button", "Login").click();

    cy.contains("h1", "Login").should("be.visible");
    cy.contains("label", "Email").find("input").type("invalid-user@example.com");
    cy.contains("label", "Password").find("input").type("wrong-password");
    cy.contains("button", "Login").click();

    cy.get('[role="alert"]').should("be.visible");
    cy.get('button[aria-label="Close error message"]').click();
    cy.get('[role="alert"]').should("not.exist");
  });

  it("creates a presentation and keeps it after refresh", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;
    const uniquePresentationName = `E2E Presentation ${Date.now()}`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Register").should("be.visible");
    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Creator");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Dashboard").should("be.visible");
    cy.contains("button", "Add New Presentation").click();

    cy.get("#presentation-name").type(uniquePresentationName);
    cy.get("#presentation-description").type("Created by Cypress");
    cy.get("#presentation-thumbnail").type("https://a.espncdn.com/combiner/i?img=/i/headshots/nba/players/full/1966.png");
    cy.contains("button", "Create").click();

    cy.contains("h2", uniquePresentationName).should("be.visible");
    cy.reload();
    cy.contains("h2", uniquePresentationName).should("be.visible");
  });

  it("logs out and redirects unauthenticated dashboard access", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Logout");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Dashboard").should("be.visible");
    cy.contains("button", "Logout").click();
    cy.contains("h1", "Welcome to Presto").should("be.visible");
    cy.location("pathname").should("eq", "/");

    cy.visit("/dashboard");
    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Welcome to Presto").should("be.visible");
  });

  it("blocks create presentation when name is empty", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Validation");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Dashboard").should("be.visible");
    cy.contains("button", "Add New Presentation").click();
    cy.contains("button", "Create").click();

    cy.get('[role="alert"]').should("contain.text", "Presentation name is required.");
    cy.get('[role="dialog"]').should("be.visible");
    cy.contains("No presentations yet. Create your first one.").should("be.visible");
  });

  it("opens and closes create modal without creating", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Modal Close");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("h1", "Dashboard").should("be.visible");
    cy.contains("button", "Add New Presentation").click();
    cy.get('[role="dialog"]').should("be.visible");
    cy.contains("button", "Close").click();

    cy.get('[role="dialog"]').should("not.exist");
    cy.contains("No presentations yet. Create your first one.").should("be.visible");
  });

  it("opens presentation card and navigates to edit page", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;
    const uniquePresentationName = `E2E Open ${Date.now()}`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Open Card");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("button", "Add New Presentation").click();
    cy.get("#presentation-name").type(uniquePresentationName);
    cy.contains("button", "Create").click();

    cy.contains("h2", uniquePresentationName)
      .closest("button")
      .click();

    cy.location("pathname").should("include", "/presentation/");
    cy.contains("button", "Edit Title").should("be.visible");
    cy.contains("h1", uniquePresentationName).should("be.visible");
  });

  it("edits presentation title and keeps it after refresh", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;
    const originalTitle = `E2E Title ${Date.now()}`;
    const updatedTitle = `E2E Title Updated ${Date.now()}`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Edit Title");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("button", "Add New Presentation").click();
    cy.get("#presentation-name").type(originalTitle);
    cy.contains("button", "Create").click();

    cy.contains("h2", originalTitle).closest("button").click();
    cy.contains("button", "Edit Title").click();

    cy.get('[role="dialog"] input[type="text"]').clear().type(updatedTitle);
    cy.contains("button", "Save").click();

    cy.contains("h1", updatedTitle).should("be.visible");
    cy.reload();
    cy.contains("h1", updatedTitle).should("be.visible");
  });

  it("updates thumbnail and clears it with persistence", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;
    const presentationTitle = `E2E Thumbnail ${Date.now()}`;
    const thumbnailUrl = "https://media.licdn.com/dms/image/v2/C5603AQF77KQnhT6RKw/profile-displayphoto-shrink_200_200-alternative/profile-displayphoto-shrink_200_200-alternative/0/1529335537435?e=2147483647&v=beta&t=X8TkMDu7i_B8isluT6QKCnlj23-taKuBLdNWbk4PX-0";

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Thumbnail");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("button", "Add New Presentation").click();
    cy.get("#presentation-name").type(presentationTitle);
    cy.contains("button", "Create").click();
    cy.contains("h2", presentationTitle).closest("button").click();

    cy.contains("button", "Edit Thumbnail").click();
    cy.get('[role="dialog"][aria-labelledby="thumbnail-modal-heading"]').within(() => {
      cy.get('input[type="url"]').clear().type(thumbnailUrl);
      cy.contains("button", "Update Thumbnail").click();
      cy.get(`img[alt="${presentationTitle} thumbnail"]`).should("be.visible");
    });

    cy.reload();

    cy.contains("button", "Edit Thumbnail").click();
    cy.get('[role="dialog"][aria-labelledby="thumbnail-modal-heading"]').within(() => {
      cy.get(`img[alt="${presentationTitle} thumbnail"]`).should("be.visible");
      cy.contains("button", "Clear").click();
      cy.get(`img[alt="${presentationTitle} thumbnail"]`).should("not.exist");
    });

    cy.reload();

    cy.contains("button", "Edit Thumbnail").click();
    cy.get('[role="dialog"][aria-labelledby="thumbnail-modal-heading"]').within(() => {
      cy.get(`img[alt="${presentationTitle} thumbnail"]`).should("not.exist");
    });
  });

  it("adds and deletes a slide with persistence", () => {
    const uniqueEmail = `presto-e2e-${Date.now()}@example.com`;
    const presentationTitle = `E2E Slides ${Date.now()}`;

    cy.visit("/");
    cy.contains("button", "Register").click();

    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("E2E Slides");
    cy.contains("label", "Password").find("input").type("Password123!");
    cy.contains("label", "Confirm Password").find("input").type("Password123!");
    cy.contains("button", "Register").click();

    cy.contains("button", "Add New Presentation").click();
    cy.get("#presentation-name").type(presentationTitle);
    cy.contains("button", "Create").click();
    cy.contains("h2", presentationTitle).closest("button").click();

    cy.get('[aria-label="Slide 1 of 1"]').should("be.visible");
    cy.contains("button", "Add Slide").click();
    cy.get('[aria-label="Slide 2 of 2"]').should("be.visible");
    cy.get('[role="tab"]').should("have.length", 2);

    cy.reload();
    cy.get('[aria-label$="of 2"]').should("be.visible");
    cy.get('[role="tab"]').should("have.length", 2);

    cy.contains("button", "Delete Slide").click();
    cy.get('[aria-label="Slide 1 of 1"]').should("be.visible");
    cy.get('[role="tab"]').should("not.exist");

    cy.reload();
    cy.get('[aria-label="Slide 1 of 1"]').should("be.visible");
    cy.get('[role="tab"]').should("not.exist");
  });
});
