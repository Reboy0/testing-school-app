import { screen } from "@testing-library/react";
import { createElement } from "react";
import { expect } from "vitest";
import { SiteHeader } from "@/components/SiteHeader";
import type { SentRequest } from "#test/api-mock";
import { renderWithProviders } from "#test/render";

/**
 * The site header as a test drives it: renders it inside the app's providers and holds every check on it, so specs
 * read as steps. `render()` is separate from the fixture so the session fixture a test takes is set up first.
 */
export class SiteHeaderObject {
  private readonly link = (name: string) => screen.queryByRole("link", { name });
  private readonly signOutButton = () => screen.queryByRole("button", { name: "Sign out" });

  render(): void {
    renderWithProviders(createElement(SiteHeader));
  }

  /** AUTH-11: the user's name links to the profile, sign-out is offered, sign-in and register are not. */
  async expectSignedInAs(name: string): Promise<void> {
    expect(await screen.findByRole("link", { name })).toHaveAttribute("href", "/profile");
    expect(this.signOutButton()).toBeInTheDocument();
    expect(this.link("Login")).not.toBeInTheDocument();
    expect(this.link("Register")).not.toBeInTheDocument();
  }

  /** AUTH-11: sign-in and register are offered, and there is neither a name nor a way to sign out. */
  async expectSignedOut(): Promise<void> {
    expect(await screen.findByRole("link", { name: "Login" })).toHaveAttribute("href", "/login");
    expect(this.link("Register")).toHaveAttribute("href", "/register");
    expect(this.signOutButton()).not.toBeInTheDocument();
  }

  /** The header asked for the session once: no reload, no second request. */
  expectSessionRequestedOnce(session: { requests: SentRequest[] }): void {
    expect(session.requests).toHaveLength(1);
  }
}
