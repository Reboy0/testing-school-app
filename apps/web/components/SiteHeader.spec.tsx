import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/SiteHeader";
import { profileDto } from "@school/test-data";
import { mockCart, mockSession } from "#test/fixtures";
import { renderWithProviders } from "#test/render";

describe("SiteHeader", () => {
  it("LOGIN-07: a signed-in user sees their name linking to the profile and a sign-out button, not sign-in or register", async () => {
    const session = mockSession(profileDto({ name: "Dana" }));
    mockCart();
    renderWithProviders(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Dana" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Login" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Register" })).not.toBeInTheDocument();
    expect(session.requests).toHaveLength(1);
  });

  it("LOGIN-08: a visitor sees links to sign in and register, and neither a name nor a way to sign out", async () => {
    mockSession();
    mockCart();
    renderWithProviders(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Login" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute("href", "/register");
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Dana" })).not.toBeInTheDocument();
  });
});
