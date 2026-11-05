import { expect } from "@playwright/test";
import { ApiClient, signIn, type Credentials } from "@school/common";
import { env } from "@env";
import { addSessionCookies } from "@utils/session";
import { PageHolder } from "@app/pageHolder";
import { Header } from "@app/component/header.component";
import { Cart } from "@app/page/cart.page";
import { Catalogue } from "@app/page/catalogue.page";
import { ForgotPassword } from "@app/page/forgot-password.page";
import { Home } from "@app/page/home.page";
import { Profile } from "@app/page/profile.page";
import { Register } from "@app/page/register.page";
import { ResetPassword } from "@app/page/reset-password.page";
import { SignIn } from "@app/page/sign-in.page";

/** Every page of the web app, reached through one object: `app.catalogue.open()`, `app.cart.expectEmpty()`. */
export class Application extends PageHolder {
  readonly header = new Header(this.page);
  readonly home = new Home(this.page);
  readonly register = new Register(this.page);
  readonly signIn = new SignIn(this.page);
  readonly forgotPassword = new ForgotPassword(this.page);
  readonly resetPassword = new ResetPassword(this.page);
  readonly profile = new Profile(this.page);
  readonly catalogue = new Catalogue(this.page);
  readonly cart = new Cart(this.page);

  /** For a path no page object owns, such as one that should not exist. */
  async goto(path: string) {
    return this.page.goto(path);
  }

  /** Signs this browser in through the API — the session cookies land in its context. */
  async signInThroughApi({ email, password }: Credentials) {
    const res = await signIn(new ApiClient(env.API_URL), { email, password });
    expect(res.status, res.text).toBe(200);
    await addSessionCookies(this.page.context(), res);
  }

  async goBack() {
    await this.page.goBack();
  }
}
