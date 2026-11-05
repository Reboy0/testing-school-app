import { randomUUID } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import type { Address } from "@prisma/client";
import type { AddressInput, RegisterInput } from "@school/shared";
import { AuthService } from "@src/auth/auth.service";
import { CartOwner, CartService, CartView } from "@src/cart/cart.service";
import { CART_COOKIE } from "@src/cart/cart-cookie";
import { MailService } from "@src/mail/mail.service";
import { UsersService } from "@src/users/users.service";

/** A signed-in session: who it is and the cookies a request sends for them. */
export interface Session {
  userId: string;
  cookies: string[];
  accessToken: string;
  refreshToken: string;
}

/** A signed-out visitor with a cart: the token, the cookie that carries it, and the cart. */
export interface Guest {
  guestToken: string;
  cookies: string[];
  cart: CartView;
}

const sessionCookies = (accessToken: string, refreshToken: string) => [
  `access_token=${accessToken}`,
  `refresh_token=${refreshToken}`,
];

/**
 * The Arrange step of an API test. Builds the state a case starts from by
 * calling the app's own services — the same code the endpoints run — rather
 * than by going through HTTP. A precondition then cannot fail for a reason
 * that belongs to another endpoint, and the only request a case sends is the
 * one it is about.
 */
export class State {
  constructor(private readonly app: INestApplication) {}

  private get auth() {
    return this.app.get(AuthService);
  }
  private get cart() {
    return this.app.get(CartService);
  }
  private get users() {
    return this.app.get(UsersService);
  }

  /** Signs an existing user in through AuthService and returns their session. */
  async signIn(email: string, password: string): Promise<Session> {
    const { userId, accessToken, refreshToken } = await this.auth.login({ email, password });
    return { userId, accessToken, refreshToken, cookies: sessionCookies(accessToken, refreshToken) };
  }

  /** Registers an account through AuthService and returns its session. */
  async register(input: RegisterInput): Promise<Session> {
    const { id, accessToken, refreshToken } = await this.auth.register(input);
    return { userId: id, accessToken, refreshToken, cookies: sessionCookies(accessToken, refreshToken) };
  }

  /**
   * Rotates a session's refresh token through AuthService, as a refresh would:
   * the old token is revoked and the session returned carries the new pair.
   */
  async refresh(session: Session): Promise<Session> {
    const { accessToken, refreshToken } = await this.auth.refresh(session.refreshToken);
    return { ...session, accessToken, refreshToken, cookies: sessionCookies(accessToken, refreshToken) };
  }

  /** A signed-out visitor who has added these products, as `[productId, quantity]` pairs. */
  async guestWith(...items: [productId: string, quantity?: number][]): Promise<Guest> {
    const guestToken = randomUUID();
    const owner = { userId: null, guestToken };
    let cart = await this.cart.getCart(owner);
    for (const [productId, quantity] of items) {
      cart = await this.addToCart(owner, productId, quantity);
    }
    return { guestToken, cookies: [`${CART_COOKIE}=${guestToken}`], cart };
  }

  /** Puts `quantity` of a product in a cart, through CartService. */
  addToCart(owner: CartOwner | Session | Guest, productId: string, quantity = 1): Promise<CartView> {
    return this.cart.addItem(toOwner(owner), { productId, quantity });
  }

  /** Saves an address for a user, through UsersService. */
  addAddress(userId: string, input: AddressInput): Promise<Address> {
    return this.users.createAddress(userId, input);
  }

  /**
   * Asks AuthService for a password-reset link, exactly as forgot-password
   * does — so the token is stored with whatever expiry the app gives it — and
   * returns the token in the clear, taken from the call that would email it.
   */
  async issueResetToken(email: string): Promise<string> {
    const mail = this.app.get(MailService);
    const send = jest.spyOn(mail, "sendPasswordReset");
    try {
      await this.auth.requestPasswordReset(email);
      const call = send.mock.calls.at(-1);
      if (!call) throw new Error(`No reset token was issued for ${email}`);
      return call[1];
    } finally {
      send.mockRestore();
    }
  }

  /** Redeems a reset token through AuthService, setting the new password. */
  redeemResetToken(token: string, password: string): Promise<void> {
    return this.auth.resetPassword(token, password);
  }
}

function toOwner(owner: CartOwner | Session | Guest): CartOwner {
  if (!("cookies" in owner)) return owner;
  return "guestToken" in owner
    ? { userId: null, guestToken: owner.guestToken }
    : { userId: owner.userId, guestToken: null };
}
