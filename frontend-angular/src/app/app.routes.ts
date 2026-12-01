import { Routes } from '@angular/router';
import { AboutPage } from './pages/about.page';
import { CartPage } from './pages/cart.page';
import { CollectionPage } from './pages/collection.page';
import { ContactPage } from './pages/contact.page';
import { HomePage } from './pages/home.page';
import { LoginPage } from './pages/login.page';
import { OrdersPage } from './pages/orders.page';
import { PlaceOrderPage } from './pages/place-order.page';
import { ProductPage } from './pages/product.page';
import { VerifyPage } from './pages/verify.page';

export const routes: Routes = [
  { path: '', component: HomePage, pathMatch: 'full' },
  { path: 'collections', component: CollectionPage },
  { path: 'about', component: AboutPage },
  { path: 'contact', component: ContactPage },
  { path: 'product/:id', component: ProductPage },
  { path: 'cart', component: CartPage },
  { path: 'login', component: LoginPage },
  { path: 'place-order', component: PlaceOrderPage },
  { path: 'orders', component: OrdersPage },
  { path: 'verify', component: VerifyPage },
  { path: '**', redirectTo: '' }
];
