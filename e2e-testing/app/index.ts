import { PageHolder } from "@app/abstract-classes";
import { Home } from "@app/page/home.page";
import { Profile } from "@app/page/profile.page";
import { SignIn } from "@app/page/sign-in.page";

/** The facade tests reach pages through: `app.signIn.open()`, `app.home.expectGreeting(name)`. */
export class Application extends PageHolder {
  home = new Home(this.page);
  signIn = new SignIn(this.page);
  profile = new Profile(this.page);
}
