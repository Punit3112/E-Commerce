import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ASSETS } from '../assets';
import { ProductCardComponent } from '../components/product-card.component';
import { TitleComponent } from '../components/title.component';
import { Product } from '../models';
import { ShopService } from '../services/shop.service';

type SortType = 'relevant' | 'price-low' | 'price-high';

@Component({
  standalone: true,
  imports: [ProductCardComponent, TitleComponent],
  template: `
    <div class="flex flex-col gap-1 sm:flex-row sm:gap-10 border-t pt-10">
      <div class="min-w-60">
        <button type="button" class="flex my-2 gap-2 items-center cursor-pointer text-xl border-0 bg-transparent p-0" (click)="showFilter = !showFilter">
          FILTERS
          <img class="h-3 sm:hidden" [class.rotate-90]="showFilter" [src]="assets.dropdown" alt="" />
        </button>
        <div class="border border-gray-300 pl-5 mt-6 py-3 sm:block" [class.hidden]="!showFilter">
          <p class="mb-3 text-sm font-medium">CATEGORIES</p>
          <div class="flex flex-col gap-2 text-sm text-gray-700 font-light">
            <label class="flex gap-2"><input class="w-3" type="checkbox" [checked]="categories.includes('Men')" (change)="toggleCategory('Men')" />Men</label>
            <label class="flex gap-2"><input class="w-3" type="checkbox" [checked]="categories.includes('Women')" (change)="toggleCategory('Women')" />Women</label>
            <label class="flex gap-2"><input class="w-3" type="checkbox" [checked]="categories.includes('Kids')" (change)="toggleCategory('Kids')" />Kids</label>
          </div>
        </div>

        <div class="border border-gray-300 pl-5 my-6 py-3 sm:block" [class.hidden]="!showFilter">
          <p class="mb-3 text-sm font-medium">TYPE</p>
          <div class="flex flex-col gap-2 text-sm text-gray-700 font-light">
            <label class="flex gap-2"><input class="w-3" type="checkbox" [checked]="subCategories.includes('Topwear')" (change)="toggleSubCategory('Topwear')" />Topwear</label>
            <label class="flex gap-2"><input class="w-3" type="checkbox" [checked]="subCategories.includes('Bottomwear')" (change)="toggleSubCategory('Bottomwear')" />Bottomwear</label>
            <label class="flex gap-2"><input class="w-3" type="checkbox" [checked]="subCategories.includes('Winterwear')" (change)="toggleSubCategory('Winterwear')" />Winterwear</label>
          </div>
        </div>
      </div>

      <div class="flex-1">
        <div class="flex justify-between text-base sm:text-2xl mb-4">
          <app-title title1="ALL" title2="COLLECTION" />
          <select [value]="sortType" (change)="onSortChange($event)" class="border border-gray-300 text-sm px-2">
            <option value="relevant">Sort: By Relevant</option>
            <option value="price-low">Sort: Price - Low to High</option>
            <option value="price-high">Sort: Price - High to Low</option>
          </select>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
          @for (product of filteredProducts; track product._id) {
            <app-product-card [product]="product" />
          } @empty {
            <p class="col-span-full text-sm text-gray-500">No products match these filters.</p>
          }
        </div>
      </div>
    </div>
  `
})
export class CollectionPage {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);
  readonly products = toSignal(this.shop.products$, { initialValue: [] });
  readonly search = toSignal(this.shop.search$, { initialValue: '' });
  categories: string[] = [];
  subCategories: string[] = [];
  showFilter = false;
  sortType: SortType = 'relevant';

  get filteredProducts(): Product[] {
    const search = this.search().trim().toLowerCase();
    const filtered = this.products().filter((product) => {
      const matchesCategory =
        this.categories.length === 0 || this.categories.includes(product.category);
      const matchesSubCategory =
        this.subCategories.length === 0 || this.subCategories.includes(product.subCategory);
      const matchesSearch = search === '' || product.name.toLowerCase().includes(search);
      return matchesCategory && matchesSubCategory && matchesSearch;
    });

    if (this.sortType === 'price-low') return filtered.sort((a, b) => a.price - b.price);
    if (this.sortType === 'price-high') return filtered.sort((a, b) => b.price - a.price);
    return filtered;
  }

  toggleCategory(value: string): void {
    this.categories = this.toggleValue(this.categories, value);
  }

  toggleSubCategory(value: string): void {
    this.subCategories = this.toggleValue(this.subCategories, value);
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'price-low' || value === 'price-high' || value === 'relevant') {
      this.sortType = value;
    }
  }

  private toggleValue(values: string[], value: string): string[] {
    return values.includes(value)
      ? values.filter((item) => item !== value)
      : [...values, value];
  }
}
