import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ASSETS } from '../assets';
import { ProductCardComponent } from '../components/product-card.component';
import { TitleComponent } from '../components/title.component';
import { Product } from '../models';
import { ShopService } from '../services/shop.service';
import { ToastService } from '../services/toast.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent, TitleComponent],
  template: `
    @if (product; as currentProduct) {
      <div class="border-t-2 pt-10 transition-opacity ease-in duration-500">
        <div class="flex flex-col gap-12 sm:flex-row">
          <div class="flex flex-1 flex-col-reverse gap-3 sm:flex-row">
            <div class="flex w-full gap-2 overflow-x-auto sm:w-[18.7%] sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto">
              @for (image of currentProduct.image; track image; let index = $index) {
                <button type="button" (click)="selectedImageIndex = index" [attr.aria-label]="'View image ' + (index + 1) + ' of ' + currentProduct.name" [attr.aria-pressed]="selectedImageIndex === index" class="w-1/4 shrink-0 sm:w-full">
                  <img [src]="image" alt="" class="w-full" />
                </button>
              }
            </div>
            <div class="w-full sm:flex-1">
              @if (selectedImage) {
                <img [src]="selectedImage" [alt]="currentProduct.name" class="w-full" />
              }
            </div>
          </div>

          <div class="flex-1">
            <h1 class="text-2xl font-medium">{{ currentProduct.name }}</h1>
            <div class="mt-2 flex items-center gap-1" aria-label="Rated 4 out of 5 based on 122 reviews">
              @for (star of [1, 2, 3, 4]; track star) { <img [src]="assets.star" alt="" class="w-3.5" /> }
              <img [src]="assets.starDull" alt="" class="w-3.5" />
              <span class="ml-2 text-sm text-gray-600">(122)</span>
            </div>
            <p class="mt-5 text-3xl font-medium">{{ shop.currency }}{{ currentProduct.price | number:'1.2-2' }}</p>
            <p class="mt-5 text-gray-600">{{ currentProduct.description }}</p>

            @if (currentProduct.sizes.length > 0) {
              <div class="mt-8">
                <p class="mb-4">Select size</p>
                <div class="flex gap-2">
                  @for (size of currentProduct.sizes; track size) {
                    <button type="button" (click)="selectedSize = size" [attr.aria-pressed]="selectedSize === size" class="border px-4 py-2" [class.border-orange-500]="selectedSize === size" [class.bg-orange-100]="selectedSize === size" [class.border-gray-300]="selectedSize !== size" [class.bg-gray-100]="selectedSize !== size">{{ size }}</button>
                  }
                </div>
              </div>
            }

            <button type="button" (click)="addToCart(currentProduct)" class="mt-8 bg-black px-8 py-3 text-sm text-white active:bg-gray-700">ADD TO CART</button>
            <hr class="mt-8 sm:w-4/5" />
            <div class="mt-5 flex flex-col gap-1 text-sm text-gray-500">
              <p>100% Original product.</p><p>Cash on delivery is available on this product.</p><p>Easy return and exchange policy within 7 days.</p>
            </div>
          </div>
        </div>

        <div class="mt-20">
          <div class="flex">
            <b class="border px-5 py-3 text-sm">Description</b>
            <p class="border px-5 py-3 text-sm">Reviews (122)</p>
          </div>
          <div class="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500">
            <p>An e-commerce website is an online platform that facilitates the buying and selling of products and services over the internet.</p>
            <p>E-commerce websites typically display products with images, descriptions, and prices, allowing customers to browse and purchase online.</p>
          </div>
        </div>

        <div class="my-20">
          <div class="py-8 text-center text-3xl"><app-title title1="RELATED" title2="PRODUCTS" /></div>
          <div class="grid grid-cols-2 gap-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            @for (related of relatedProducts; track related._id) {
              <app-product-card [product]="related" />
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="border-t py-20 text-center">
        @if (shop.products.length > 0) {
          <p class="mb-4 text-gray-700">Product not found.</p>
          <a routerLink="/collections" class="underline">Back to collection</a>
        }
      </div>
    }
  `
})
export class ProductPage {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly toast = inject(ToastService);
  product: Product | null = null;
  selectedImageIndex = 0;
  selectedSize = '';

  constructor() {
    combineLatest([this.route.paramMap, this.shop.products$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, products]) => {
        const productId = params.get('id');
        this.product = products.find((item) => item._id === productId) ?? null;
        this.selectedImageIndex = 0;
        this.selectedSize = '';
        this.changeDetector.markForCheck();
      });
  }

  get selectedImage(): string | undefined {
    const images = this.product?.image ?? [];
    return images[this.selectedImageIndex] ?? images[0];
  }

  get relatedProducts(): Product[] {
    if (!this.product) return [];
    return this.shop.products
      .filter((item) =>
        item._id !== this.product?._id &&
        item.category === this.product?.category &&
        item.subCategory === this.product?.subCategory
      )
      .slice(0, 5);
  }

  async addToCart(product: Product): Promise<void> {
    if (product.sizes.length > 0 && !this.selectedSize) {
      this.toast.error('Please select product size');
      return;
    }
    if (await this.shop.addToCart(product._id, this.selectedSize)) {
      this.toast.success('Product added to cart');
    }
  }
}
