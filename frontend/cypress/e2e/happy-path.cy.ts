/// <reference types="cypress" />

describe("Happy path", () => {
  it("completes the admin happy path from register to relogin", () => {
    const uniqueEmail = `presto-happy-${Date.now()}@example.com`;
    const password = "Password123!";
    const originalTitle = `Happy Deck ${Date.now()}`;
    const updatedTitle = `Happy Deck Updated ${Date.now()}`;
    const updatedThumbnail = "https://preview.redd.it/the-mc-did-the-speed-i-need-this-face-meme-v0-umwfow8xjd9g1.png?width=340&format=png&auto=webp&s=8953f06810d64c45ba1a7b6b535a477533e09228";

    cy.visit("/");

    // 1. Registers successfully
    cy.contains("button", "Register").click();
    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Name").find("input").type("Happy Admin");
    cy.contains("label", "Password").find("input").type(password);
    cy.contains("label", "Confirm Password").find("input").type(password);
    cy.contains("button", "Register").click();
    cy.contains("h1", "Dashboard").should("be.visible");

    // 2. Creates a new presentation successfully
    cy.contains("button", "Add New Presentation").click();
    cy.get("#presentation-name").type(originalTitle);
    cy.contains("button", "Create").click();
    cy.contains("h2", originalTitle).should("be.visible");

    // Enter edit page
    cy.contains("h2", originalTitle).closest("button").click();
    cy.location("pathname").should("include", "/presentation/");

    // 3. Updates thumbnail and name successfully
    cy.contains("button", "Edit Title").click();
    cy.get('[role="dialog"] input[type="text"]').clear().type(updatedTitle);
    cy.contains("button", "Save").click();
    cy.contains("h1", updatedTitle).should("be.visible");

    cy.contains("button", "Edit Thumbnail").click();
    cy.get('[role="dialog"][aria-labelledby="thumbnail-modal-heading"]').within(() => {
      cy.get('input[type="url"]').clear().type(updatedThumbnail);
      cy.contains("button", "Update Thumbnail").click();
      cy.get(`img[alt="${updatedTitle} thumbnail"]`).should("be.visible");
    });
    cy.contains("button", "Close").click();

    // 4. Adds some slides successfully
    cy.get('[aria-label="Slide 1 of 1"]').should("be.visible");
    cy.contains("button", "Add Slide").click();
    cy.contains("button", "Add Slide").click();
    cy.get('[role="tab"]').should("have.length", 3);

    // 5. Switches between slides successfully
    cy.contains('[role="tab"]', "Slide 2").click();
    cy.get('[aria-label="Slide 2 of 3"]').should("be.visible");
    cy.contains('[role="tab"]', "Slide 3").click();
    cy.get('[aria-label="Slide 3 of 3"]').should("be.visible");

    // 6. Deletes a presentation successfully
    cy.contains("button", "Delete Presentation").click();
    cy.contains('[role="dialog"] button', "Yes").click();
    cy.location("pathname").should("eq", "/dashboard");
    cy.contains("h2", updatedTitle).should("not.exist");

    // 7. Logs out successfully
    cy.contains("button", "Logout").click();
    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Welcome to Presto").should("be.visible");

    // 8. Logs back in successfully
    cy.contains("button", "Login").click();
    cy.contains("label", "Email").find("input").type(uniqueEmail);
    cy.contains("label", "Password").find("input").type(password);
    cy.contains("button", "Login").click();
    cy.location("pathname").should("eq", "/dashboard");
    cy.contains("h1", "Dashboard").should("be.visible");
  });
});
