import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, firstValueFrom, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, Product } from '../models';
import { ToastService } from './toast.service';

interface ProductListResponse {
  success: boolean;
  message?: string;
  products?: Product[];
}

interface CartResponse {
  success: boolean;
  message?: string;
  cartData?: Record<string, Record<string, number>>;
}

@Injectable({ providedIn: 'root' })
export class ShopService {
  readonly backendUrl = environment.backendUrl.replace(/\/$/, '');
  readonly currency = '$';
  readonly deliveryFee = 10;

  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly productsSubject = new BehaviorSubject<Product[]>([]);
  private readonly cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  private readonly tokenSubject = new BehaviorSubject<string | null>(this.readToken());
  private readonly searchSubject = new BehaviorSubject('');
  private readonly showSearchSubject = new BehaviorSubject(false);

  readonly products$ = this.productsSubject.asObservable();
  readonly cartItems$ = this.cartItemsSubject.asObservable();
  readonly cartCount$ = this.cartItems$.pipe(
    map((items) => items.reduce((total, item) => total + item.quantity, 0))
  );
  readonly token$ = this.tokenSubject.asObservable();
  readonly search$ = this.searchSubject.asObservable();
  readonly showSearch$ = this.showSearchSubject.asObservable();

  constructor() {
    this.loadProducts();
    this.token$.subscribe((token) => {
      if (token) {
        this.loadCart(token);
      } else {
        this.cartItemsSubject.next([]);
      }
    });
  }

  get products(): Product[] {
    return this.productsSubject.value;
  }

  get cartItems(): CartItem[] {
    return this.cartItemsSubject.value;
  }

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get search(): string {
    return this.searchSubject.value;
  }

  get cartCount(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  getCartAmount(): number {
    return this.cartItems.reduce((total, item) => {
      const product = this.products.find((entry) => entry._id === item.productId);
      return product ? total + product.price * item.quantity : total;
    }, 0);
  }

  setSearch(value: string): void {
    this.searchSubject.next(value);
  }

  setShowSearch(value: boolean): void {
    this.showSearchSubject.next(value);
  }

  setToken(token: string | null): void {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    this.tokenSubject.next(token);
  }

  clearCart(): void {
    this.cartItemsSubject.next([]);
  }

  async addToCart(productId: string, size = ''): Promise<boolean> {
    const product = this.products.find((item) => item._id === productId);
    if (!product || (product.sizes.length > 0 && !product.sizes.includes(size))) {
      return false;
    }

    const token = this.token;
    if (!token) {
      this.toast.error('Please sign in to add items to your cart');
      return false;
    }

    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string }>(
          `${this.backendUrl}/api/cart/add`,
          { itemId: productId, size },
          { headers: this.authHeaders(token) }
        )
      );
      if (!response.success) {
        this.toast.error(response.message || 'Unable to add item to cart');
        return false;
      }

      const existing = this.cartItems.find(
        (item) => item.productId === productId && item.size === size
      );
      this.cartItemsSubject.next(
        existing
          ? this.cartItems.map((item) =>
              item.productId === productId && item.size === size
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          : [...this.cartItems, { productId, size, quantity: 1 }]
      );
      return true;
    } catch (error) {
      this.toast.error(this.errorMessage(error, 'Unable to add item to cart'));
      return false;
    }
  }

  async updateCartQuantity(productId: string, size: string, quantity: number): Promise<void> {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    const token = this.token;
    if (!token) {
      this.toast.error('Please sign in to update your cart');
      return;
    }

    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string }>(
          `${this.backendUrl}/api/cart/update`,
          { itemId: productId, size, quantity },
          { headers: this.authHeaders(token) }
        )
      );
      if (!response.success) {
        this.toast.error(response.message || 'Unable to update cart');
        return;
      }
      this.cartItemsSubject.next(
        this.cartItems.map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity }
            : item
        )
      );
    } catch (error) {
      this.toast.error(this.errorMessage(error, 'Unable to update cart'));
    }
  }

  async removeFromCart(productId: string, size: string): Promise<void> {
    const token = this.token;
    if (!token) {
      this.toast.error('Please sign in to update your cart');
      return;
    }

    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string }>(
          `${this.backendUrl}/api/cart/update`,
          { itemId: productId, size, quantity: 0 },
          { headers: this.authHeaders(token) }
        )
      );
      if (!response.success) {
        this.toast.error(response.message || 'Unable to remove item from cart');
        return;
      }
      this.cartItemsSubject.next(
        this.cartItems.filter(
          (item) => item.productId !== productId || item.size !== size
        )
      );
    } catch (error) {
      this.toast.error(this.errorMessage(error, 'Unable to remove item from cart'));
    }
  }

  private loadProducts(): void {
    this.http.get<ProductListResponse>(`${this.backendUrl}/api/product/list`).subscribe({
      next: (response) => {
        if (!response.success || !Array.isArray(response.products)) {
          this.toast.error(response.message || 'Unable to load products');
          return;
        }
        this.productsSubject.next(response.products);
      },
      error: (error: unknown) =>
        this.toast.error(this.errorMessage(error, 'Unable to load products'))
    });
  }

  private loadCart(token: string): void {
    this.http
      .post<CartResponse>(
        `${this.backendUrl}/api/cart/get`,
        {},
        { headers: this.authHeaders(token) }
      )
      .subscribe({
        next: (response) => {
          if (!response.success || !response.cartData || Array.isArray(response.cartData)) {
            this.toast.error(response.message || 'Unable to load your cart');
            return;
          }
          this.cartItemsSubject.next(
            Object.entries(response.cartData).flatMap(([productId, sizeQuantities]) => {
              if (!sizeQuantities || typeof sizeQuantities !== 'object') return [];
              return Object.entries(sizeQuantities)
                .map(([size, quantity]) => ({ productId, size, quantity: Number(quantity) }))
                .filter((item) => Number.isSafeInteger(item.quantity) && item.quantity > 0);
            })
          );
        },
        error: (error: unknown) =>
          this.toast.error(this.errorMessage(error, 'Unable to load your cart'))
      });
  }

  private readToken(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem('token');
  }

  private authHeaders(token: string): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      return typeof message === 'string' ? message : error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  }
}
