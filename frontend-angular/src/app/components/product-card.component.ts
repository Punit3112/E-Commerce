import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../models';
import { ShopService } from '../services/shop.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a [routerLink]="['/product', product._id]" class="text-gray-700 cursor-pointer">
      <div class="overflow-hidden">
        <img [src]="product.image[0]" [alt]="product.name" class="transition duration-300 hover:scale-110" />
      </div>
      <p class="pt-3 pb-1 text-sm">{{ product.name }}</p>
      <p class="text-sm font-medium">{{ shop.currency }}{{ product.price | number:'1.2-2' }}</p>
    </a>
  `
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  constructor(readonly shop: ShopService) {}
}
