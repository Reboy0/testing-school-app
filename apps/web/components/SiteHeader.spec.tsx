import { screen } from "@testing-library/react";
import { SiteHeader } from "@/components/SiteHeader";
import { renderWithProviders } from "#test/render";
import { describe, expect, test } from "#test/test";

describe("SiteHeader", () => {
  test("LOGIN-07: a signed-in user sees their name linking to the profile and a sign-out button, not sign-in or register", async ({
    signedIn: { profile, session },
  }) => {
    renderWithProviders(<SiteHeader />);

    expect(await screen.findByRole("link", { name: profile.name })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Login" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Register" })).not.toBeInTheDocument();
    expect(session.requests).toHaveLength(1);
  });

  test("LOGIN-08: a visitor sees links to sign in and register, and neither a name nor a way to sign out", async ({ visitor }) => {
    void visitor; // the fixture answers the session (401) and the cart; taking it is what starts it
    renderWithProviders(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Login" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute("href", "/register");
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
  });
});
