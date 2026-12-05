import { PageHolder } from "@app/abstract-classes";
import { Cart } from "@app/page/cart.page";
import { Catalogue } from "@app/page/catalogue.page";
import { Home } from "@app/page/home.page";
import { Profile } from "@app/page/profile.page";
import { SignIn } from "@app/page/sign-in.page";

/** The facade tests reach pages through: `app.signIn.open()`, `app.catalogue.addToCartAndExpectAdded(name)`. */
export class Application extends PageHolder {
  home = new Home(this.page);
  signIn = new SignIn(this.page);
  profile = new Profile(this.page);
  catalogue = new Catalogue(this.page);
  cart = new Cart(this.page);
}
