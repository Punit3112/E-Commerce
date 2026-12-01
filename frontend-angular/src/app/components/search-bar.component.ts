import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { ASSETS } from '../assets';
import { ShopService } from '../services/shop.service';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    @if (isCollection && (shop.showSearch$ | async)) {
      <div class="border-t border-b bg-gray-50 text-center">
        <div class="inline-flex items-center justify-center border border-gray-400 px-5 py-2 my-5 mx-3 rounded-full w-3/4 sm:w-1/2">
          <input
            type="text"
            placeholder="Search..."
            [value]="(shop.search$ | async) ?? ''"
            (input)="onSearch($event)"
            class="flex-1 outline-none bg-inherit text-sm"
          />
          <img [src]="assets.search" alt="" class="w-4 cursor-pointer" />
        </div>
        <button type="button" (click)="shop.setShowSearch(false)" class="inline border-0 bg-transparent p-0">
          <img [src]="assets.cross" alt="Close search" class="inline w-3 cursor-pointer" />
        </button>
      </div>
    }
  `
})
export class SearchBarComponent {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  isCollection = this.router.url === '/collections';

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        this.isCollection = event.urlAfterRedirects === '/collections';
        this.shop.setShowSearch(false);
      });
  }

  onSearch(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) this.shop.setSearch(target.value);
  }
}
