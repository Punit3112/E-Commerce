import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ASSETS } from '../assets';
import { CartTotalComponent } from '../components/cart-total.component';
import { TitleComponent } from '../components/title.component';
import { CartItem, Product } from '../models';
import { ShopService } from '../services/shop.service';

interface DisplayCartItem {
  cartItem: CartItem;
  product: Product;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, CartTotalComponent, TitleComponent],
  template: `
    <div class="border-t pt-14">
      <app-title title1="YOUR" title2="CART" />
      @if (items().length === 0) {
        <p class="text-gray-600">Your cart is empty. <a routerLink="/collections" class="underline">Browse products</a></p>
      } @else {
        <div>
          @for (entry of items(); track entry.cartItem.productId + entry.cartItem.size) {
            <div class="grid grid-cols-[4fr_0.5fr_0.5fr] items-center gap-4 border-t border-b py-4 text-gray-700 sm:grid-cols-[4fr_2fr_0.5fr]">
              <div class="flex items-start gap-6">
                <img [src]="entry.product.image[0]" [alt]="entry.product.name" class="w-16 sm:w-20" />
                <div>
                  <p class="text-xs font-medium sm:text-lg">{{ entry.product.name }}</p>
                  <div class="mt-2 flex items-center gap-5">
                    <p>{{ shop.currency }}{{ entry.product.price | number:'1.2-2' }}</p>
                    @if (entry.cartItem.size) { <p class="border bg-slate-50 px-2 py-1 sm:px-3 sm:py-1">{{ entry.cartItem.size }}</p> }
                  </div>
                </div>
              </div>
              <input
                class="max-w-10 border px-1 py-1 sm:max-w-20 sm:px-2"
                type="number"
                min="1"
                [value]="entry.cartItem.quantity"
                (change)="updateQuantity(entry.cartItem, $event)"
                [attr.aria-label]="'Quantity for ' + entry.product.name"
              />
              <button type="button" class="justify-self-end border-0 bg-transparent p-0" (click)="shop.removeFromCart(entry.cartItem.productId, entry.cartItem.size)" [attr.aria-label]="'Remove ' + entry.product.name + ' from cart'">
                <img [src]="assets.bin" alt="" class="mr-4 w-4 cursor-pointer sm:w-5" />
              </button>
            </div>
          }
        </div>
        <div class="my-20 flex justify-end">
          <div class="w-full sm:w-[450px]">
            <app-cart-total [subtotal]="subtotal()" />
            <div class="w-full text-end">
              <a routerLink="/place-order" class="my-8 inline-block bg-black px-8 py-3 text-sm text-white">PROCEED TO CHECKOUT</a>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class CartPage {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);
  private readonly destroyRef = inject(DestroyRef);
  readonly items = signal<DisplayCartItem[]>([]);
  readonly subtotal = signal(0);

  constructor() {
    combineLatest([this.shop.cartItems$, this.shop.products$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([cartItems, products]) => {
        this.items.set(cartItems.flatMap((cartItem) => {
          const product = products.find((entry) => entry._id === cartItem.productId);
          return product ? [{ cartItem, product }] : [];
        }));
        this.subtotal.set(this.shop.getCartAmount());
      });
  }

  updateQuantity(item: CartItem, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    void this.shop.updateCartQuantity(item.productId, item.size, Number(target.value));
  }
}
