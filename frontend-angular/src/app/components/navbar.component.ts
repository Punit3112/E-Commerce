import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ASSETS } from '../assets';
import { ShopService } from '../services/shop.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive],
  template: `
    <div class="flex justify-between items-center py-5 font-medium">
      <a routerLink="/"><img [src]="assets.logo" alt="Logo" class="w-36" /></a>

      <ul class="hidden sm:flex gap-5 text-sm text-gray-700">
        <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="flex flex-col items-center gap-1"><p>HOME</p><hr class="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></a></li>
        <li><a routerLink="/collections" routerLinkActive="active" class="flex flex-col items-center gap-1"><p>COLLECTIONS</p><hr class="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></a></li>
        <li><a routerLink="/about" routerLinkActive="active" class="flex flex-col items-center gap-1"><p>ABOUT</p><hr class="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></a></li>
        <li><a routerLink="/contact" routerLinkActive="active" class="flex flex-col items-center gap-1"><p>CONTACT</p><hr class="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></a></li>
      </ul>

      <div class="flex gap-6 items-center">
        <button type="button" class="border-0 bg-transparent p-0" aria-label="Search products" (click)="openSearch()">
          <img [src]="assets.search" alt="" class="w-5 cursor-pointer" />
        </button>
        <div class="group relative">
          <a [routerLink]="shop.token ? '/orders' : '/login'"><img [src]="assets.profile" alt="Profile" class="w-5 cursor-pointer" /></a>
          @if (shop.token) {
            <div class="absolute pt-4 right-0 hidden group-hover:block dropdown-menu">
              <div class="flex flex-col gap-2 bg-slate-100 text-gray-500 rounded px-5 py-3 w-36">
                <p class="cursor-pointer hover:text-black">My Profile</p>
                <a routerLink="/orders" class="cursor-pointer hover:text-black">Orders</a>
                <button type="button" (click)="logout()" class="cursor-pointer text-left hover:text-black">Logout</button>
              </div>
            </div>
          }
        </div>
        <a routerLink="/cart" class="relative">
          <img [src]="assets.cart" alt="Cart" class="w-5 min-w-5 cursor-pointer" />
          @if (shop.cartCount$ | async; as cartCount) {
            @if (cartCount > 0) {
              <p class="absolute bg-black text-white rounded-full aspect-square text-center right-[-5px] bottom-[-5px] w-4 text-[8px] leading-4">{{ cartCount }}</p>
            }
          }
        </a>
        <button type="button" class="sm:hidden border-0 bg-transparent p-0" aria-label="Open menu" (click)="visible = true">
          <img [src]="assets.menu" alt="" class="w-5 cursor-pointer" />
        </button>
      </div>

      <div class="absolute top-0 right-0 bottom-0 z-30 transition-all duration-300 bg-white" [class.w-full]="visible" [class.w-0]="!visible">
        <div class="text-gray-600 flex flex-col overflow-hidden whitespace-nowrap">
          <button type="button" (click)="visible = false" class="flex items-center gap-4 p-3 cursor-pointer border-0 bg-transparent text-left">
            <img [src]="assets.dropdown" alt="" class="h-4 rotate-180" /><p>Back</p>
          </button>
          <a routerLink="/" (click)="visible = false" class="pl-6 py-2 border-b">HOME</a>
          <a routerLink="/collections" (click)="visible = false" class="pl-6 py-2 border-b">COLLECTIONS</a>
          <a routerLink="/about" (click)="visible = false" class="pl-6 py-2 border-b">ABOUT</a>
          <a routerLink="/contact" (click)="visible = false" class="pl-6 py-2 border-b">CONTACT</a>
        </div>
      </div>
    </div>
  `
})
export class NavbarComponent {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);
  private readonly router = inject(Router);
  visible = false;

  openSearch(): void {
    if (this.router.url !== '/collections') {
      void this.router.navigate(['/collections']).then(() => this.shop.setShowSearch(true));
      return;
    }
    this.shop.setShowSearch(true);
  }

  logout(): void {
    this.shop.setToken(null);
    void this.router.navigate(['/login']);
  }
}
