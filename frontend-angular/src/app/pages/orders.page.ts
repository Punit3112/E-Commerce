import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TitleComponent } from '../components/title.component';
import { StoreOrder } from '../models';
import { ShopService } from '../services/shop.service';
import { ToastService } from '../services/toast.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, TitleComponent],
  template: `
    <div class="border-t pt-16">
      <div class="text-2xl"><app-title title1="MY" title2="ORDERS" /></div>

      @if (!shop.token) {
        <p class="text-gray-600">Please <a routerLink="/login" class="underline">sign in</a> to view your orders.</p>
      } @else if (isLoading()) {
        <p role="status">Loading your orders...</p>
      } @else if (loadError()) {
        <p role="alert">{{ loadError() }}</p>
      } @else if (displayOrders.length === 0) {
        <p class="text-gray-600">You haven&apos;t placed any orders yet.</p>
      } @else {
        <div class="border-t">
          @for (order of displayOrders; track order._id) {
            @for (item of order.items; track item.productId + $index) {
              <div class="grid grid-cols-1 items-center gap-4 border-b py-4 text-sm text-gray-700 sm:grid-cols-[minmax(0,2fr)_minmax(150px,1fr)_112px]">
                <div class="flex min-w-0 items-start gap-5">
                  <img [src]="item.image" [alt]="item.name" class="h-[84px] w-[72px] shrink-0 bg-gray-100 object-cover" />
                  <div class="min-w-0">
                    <p class="font-medium sm:text-base">{{ item.name }}</p>
                    <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-600">
                      <p class="text-base text-gray-800">{{ shop.currency }}{{ item.price | number:'1.2-2' }}</p>
                      <p>Quantity: {{ item.quantity }}</p>
                      @if (item.size) { <p>Size: {{ item.size }}</p> }
                    </div>
                    <p class="mt-2 text-gray-500">Date: {{ getOrderDate(order.date) }}</p>
                    <p class="mt-1 text-gray-500">Payment: {{ getPaymentMethod(order.paymentMethod) }}</p>
                  </div>
                </div>
                <p class="flex items-center gap-2 text-gray-600">
                  <span class="h-2 w-2 shrink-0 rounded-full" [class.bg-red-500]="order.status === 'Cancelled'" [class.bg-gray-400]="order.status === 'Delivered'" [class.bg-green-500]="order.status !== 'Cancelled' && order.status !== 'Delivered'"></span>
                  {{ getDisplayStatus(order.status) }}
                </p>
                <button type="button" class="w-fit border border-gray-200 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60 sm:justify-self-end sm:text-sm" [disabled]="trackingOrderId() === order._id" (click)="trackOrder(order._id)">
                    {{ trackingOrderId() === order._id ? 'Checking...' : 'Track Order' }}
                </button>
              </div>
            }
          }
        </div>
      }
    </div>
  `
})
export class OrdersPage {
  readonly shop = inject(ShopService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly orders = signal<StoreOrder[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal('');
  readonly trackingOrderId = signal('');

  constructor() {
    void this.fetchOrders();
  }

  get displayOrders(): StoreOrder[] {
    return this.orders().filter((order) => order.paymentMethod === 'cod' || order.payment);
  }

  async fetchOrders(): Promise<void> {
    if (!this.shop.token) {
      this.orders.set([]);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.loadError.set('');
    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string; orders?: StoreOrder[] }>(
          `${this.shop.backendUrl}/api/order/userorders`,
          {},
          { headers: this.authHeaders() }
        )
      );
      if (!response.success || !Array.isArray(response.orders)) {
        throw new Error(response.message || 'Unable to load orders');
      }
      this.orders.set(response.orders);
    } catch (error) {
      this.loadError.set(this.errorMessage(error, 'Unable to load orders'));
      this.toast.error(this.loadError());
    } finally {
      this.isLoading.set(false);
    }
  }

  getDisplayStatus(status: string): string {
    return status === 'Order Placed' ? 'Ready to ship' : status || 'Processing';
  }

  getPaymentMethod(method: string | undefined): string {
    const labels: Record<string, string> = {
      cod: 'COD',
      stripe: 'Stripe',
      razorpay: 'Razorpay'
    };
    return labels[method?.toLowerCase() ?? ''] || method || 'Unknown';
  }

  getOrderDate(date: number | string): string {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return '';
    return `${parsedDate.getDate()}, ${parsedDate.toLocaleDateString('en-US', {
      month: 'short'
    })}, ${parsedDate.getFullYear()}`;
  }

  async trackOrder(orderId: string): Promise<void> {
    this.trackingOrderId.set(orderId);
    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string; orders?: StoreOrder[] }>(
          `${this.shop.backendUrl}/api/order/userorders`,
          {},
          { headers: this.authHeaders() }
        )
      );
      if (!response.success || !Array.isArray(response.orders)) {
        throw new Error(response.message || 'Unable to refresh order status');
      }
      this.orders.set(response.orders);
      const latestOrder = response.orders.find((order) => order._id === orderId);
      if (!latestOrder) throw new Error('Order not found');
      this.toast.info(`Current order status: ${this.getDisplayStatus(latestOrder.status)}`);
    } catch (error) {
      this.toast.error(this.errorMessage(error, 'Unable to refresh order status'));
    } finally {
      this.trackingOrderId.set('');
    }
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.shop.token}` });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      return typeof message === 'string' ? message : error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
  }
}
