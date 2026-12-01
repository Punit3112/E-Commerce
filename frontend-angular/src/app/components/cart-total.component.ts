import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ShopService } from '../services/shop.service';
import { TitleComponent } from './title.component';

@Component({
  selector: 'app-cart-total',
  standalone: true,
  imports: [CommonModule, TitleComponent],
  template: `
    <div class="w-full">
      <div class="text-2xl">
        <app-title title1="CART" title2="TOTALS" />
      </div>
      <div class="mt-2 flex flex-col gap-2 text-sm">
        <div class="flex justify-between">
          <p>Subtotal</p>
          <p>{{ shop.currency }} {{ subtotal | number:'1.2-2' }}</p>
        </div>
        <hr />
        <div class="flex justify-between">
          <p>Shipping Fee</p>
          <p>{{ shop.currency }} {{ shop.deliveryFee | number:'1.2-2' }}</p>
        </div>
        <hr />
        <div class="flex justify-between">
          <b>Total</b>
          <b>{{ shop.currency }} {{ total | number:'1.2-2' }}</b>
        </div>
      </div>
    </div>
  `
})
export class CartTotalComponent {
  @Input() subtotal = 0;

  constructor(readonly shop: ShopService) {}

  get total(): number {
    return this.subtotal === 0 ? 0 : this.subtotal + this.shop.deliveryFee;
  }
}
