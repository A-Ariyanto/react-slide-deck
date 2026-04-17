/// <reference types="cypress" />

const openEditorWithFreshDeck = (title: string) => {
  const uniqueEmail = `presto-bonus-${Date.now()}@example.com`;
  const password = "Password123!";

  cy.visit("/");
  cy.contains("button", "Register").click();
  cy.contains("label", "Email").find("input").type(uniqueEmail);
  cy.contains("label", "Name").find("input").type("Bonus Tester");
  cy.contains("label", "Password").find("input").type(password);
  cy.contains("label", "Confirm Password").find("input").type(password);
  cy.contains("button", "Register").click();

  cy.contains("button", "Add New Presentation").click();
  cy.get("#presentation-name").type(title);
  cy.contains("button", "Create").click();

  cy.contains("h2", title).closest("button").click();
  cy.location("pathname").should("include", "/presentation/");
};

describe("Bonus features", () => {
  it("2.4.6 preview transitions keep navigation functional", () => {
    cy.viewport(1280, 800);
    openEditorWithFreshDeck(`Transition Deck ${Date.now()}`);

    cy.contains("button", "Add Slide").click();
    cy.contains("button", "Add Slide").click();
    cy.get('[role="tab"]').should("have.length", 3);

    cy.contains("button", "Preview").click();
    cy.window().then((win) => {
      const previewPath = win.location.pathname.replace("/edit", "/preview");
      cy.visit(`${previewPath}?slide=1`);
    });

    cy.get('[aria-label="Slide 1 of 3"]').should("be.visible");
    cy.get('button[aria-label="Go to next slide"]').click();
    cy.get('[aria-label="Slide 2 of 3"]').should("be.visible");
    cy.get('button[aria-label="Go to next slide"]').click();
    cy.get('[aria-label="Slide 3 of 3"]').should("be.visible");
  });

  it("2.4.7 slide panel supports drag reorder and mini-preview", () => {
    cy.viewport(1280, 800);
    openEditorWithFreshDeck(`Panel Deck ${Date.now()}`);
    cy.intercept("PUT", "**/store").as("putStore");

    cy.contains("button", "Add Text").click();
    cy.get('[role="dialog"] textarea').type("Mini Preview Text");
    cy.contains('[role="dialog"] button', "Add").click();

    cy.contains("button", "Background").click();
    cy.get('[role="dialog"]').within(() => {
      cy.contains("label", "Current Slide Style")
        .parent()
        .find("select")
        .first()
        .select("Solid");
      cy.contains("label", "Current Slide Primary Color")
        .find("input")
        .invoke("val", "#fca5a5")
        .trigger("input")
        .trigger("change");
      cy.contains("button", "Save").click();
    });
    cy.wait("@putStore");

    cy.contains("button", "Add Slide").click();
    cy.contains("button", "Add Slide").click();

    cy.contains("button", "Slide Panel").click();

    cy.contains('[role="dialog"] button', "Slide 1")
      .find('div[style*="background-color"], div[style*="background-image"]')
      .should("exist");
    cy.contains('[role="dialog"] button', "Slide 1")
      .contains("Mini Preview Text")
      .should("exist");

    cy.window().then((win) => {
      const dataTransfer = new win.DataTransfer();
      cy.contains('[role="dialog"] button', "Slide 1")
        .trigger("dragstart", { dataTransfer })
        .then(() => {
          cy.contains('[role="dialog"] button', "Slide 3")
            .trigger("dragover", { dataTransfer })
            .trigger("drop", { dataTransfer });
        });
    });

    cy.contains('[role="dialog"] button', "Close").click();
    cy.contains("button", "Slide Panel").click();
    cy.contains('[role="dialog"] button', "Slide 3")
      .contains("Mini Preview Text")
      .should("exist");
  });

  it("2.4.8 revision history captures over time and restores snapshot", () => {
    cy.viewport(1280, 800);
    openEditorWithFreshDeck(`History Deck ${Date.now()}`);
    cy.intercept("PUT", "**/store").as("putStore");

    cy.clock(Date.now());

    cy.contains("button", "Add Text").click();
    cy.get('[role="dialog"] textarea').type("Version One");
    cy.contains('[role="dialog"] button', "Add").click();
    cy.wait("@putStore");

    cy.tick(61_000);

    cy.contains("button", "Add Text").click();
    cy.get('[role="dialog"] textarea').type("Version Two");
    cy.contains('[role="dialog"] button', "Add").click();
    cy.wait("@putStore");

    cy.contains("button", "History").click();
    cy.contains('[role="dialog"] li', "Snapshot at").should("have.length.at.least", 1);

    cy.get('[role="dialog"] li')
      .last()
      .contains("button", "Restore")
      .click();

    cy.contains("Version One").should("be.visible");
    cy.contains("Version Two").should("not.exist");

    cy.reload();
    cy.contains("Version One").should("be.visible");
    cy.contains("Version Two").should("not.exist");
  });
});
