import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ASSETS } from '../assets';
import { ProductCardComponent } from '../components/product-card.component';
import { TitleComponent } from '../components/title.component';
import { NewsletterComponent } from '../components/newsletter.component';
import { ShopService } from '../services/shop.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, CommonModule, ProductCardComponent, TitleComponent, NewsletterComponent],
  template: `
    <div class="flex flex-col sm:flex-row border border-gray-400">
      <div class="w-full sm:w-1/2 flex items-center justify-center py-0 sm:py-10">
        <div class="text-[#414141]">
          <div class="flex items-center gap-2">
            <p class="w-8 md:w-11 h-[2px] bg-[#414141]"></p>
            <p class="font-medium text-sm md:text-base">OUR BESTSELLERS</p>
          </div>
          <h1 class="text-3xl lg:text-5xl sm:py-3 leading-relaxed prata-regular">LATEST ARRIVALS</h1>
          <div class="flex items-center gap-2">
            <p class="font-medium text-sm md:text-base">SHOP NOW</p>
            <p class="w-8 md:w-11 h-[2px] bg-[#414141]"></p>
          </div>
        </div>
      </div>
      <img class="w-full sm:w-1/2" [src]="assets.hero" alt="Latest arrivals" />
    </div>

    @if (shop.products$ | async; as products) {
      <div class="my-10">
        <div class="text-center py-8 text-3xl">
          <app-title title1="Latest" title2="Collection" />
        </div>
        <p class="w-3/4 text-gray-600 m-auto text-xs sm:text-sm md:text-base">
          Discover our latest collection of products, designed to meet all your needs and preferences. Lorem ipsum dolor sit amet consectetur adipisicing elit. Eligendi similique labore adipisci possimus illo nemo earum nam quisquam, eaque, maiores enim.
        </p>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 pt-10">
          @for (product of products.slice(0, 10); track product._id) {
            <app-product-card [product]="product" />
          }
        </div>
      </div>

      <div class="my-10">
        <div class="text-center py-8 text-3xl">
          <app-title title1="Best" title2="Sellers" />
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 pt-10">
          @for (product of products.filter(isBestseller).slice(0, 5); track product._id) {
            <app-product-card [product]="product" />
          }
        </div>
      </div>
    }

    <div class="flex flex-col sm:flex-row gap-12 sm:gap-2 justify-around text-center py-20 text-xs sm:text-sm md:text-base text-gray-700">
      <div>
        <img class="w-12 m-auto mb-5" [src]="assets.exchange" alt="Easy exchanges" />
        <p class="font-semibold">Easy Exchange Policy</p>
        <p class="text-gray-400">We offer a hassle-free exchange process for all our products.</p>
      </div>
      <div>
        <img class="w-12 m-auto mb-5" [src]="assets.quality" alt="Quality guarantee" />
        <p class="font-semibold">Quality Guarantee</p>
        <p class="text-gray-400">We stand behind our products with a comprehensive quality guarantee.</p>
      </div>
      <div>
        <img class="w-12 m-auto mb-5" [src]="assets.support" alt="Customer support" />
        <p class="font-semibold">Best Customer Service</p>
        <p class="text-gray-400">We provide exceptional customer support to ensure your satisfaction.</p>
      </div>
    </div>

    <app-newsletter />
  `
})
export class HomePage {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);

  isBestseller(product: { bestseller: boolean }): boolean {
    return product.bestseller;
  }
}
