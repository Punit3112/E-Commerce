import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ASSETS } from '../assets';
import { CartTotalComponent } from '../components/cart-total.component';
import { TitleComponent } from '../components/title.component';
import { DeliveryAddress } from '../models';
import { ShopService } from '../services/shop.service';
import { ToastService } from '../services/toast.service';

interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOrderResponse {
  success: boolean;
  message?: string;
  keyId?: string;
  orderId?: string;
  razorpayOrder?: { id: string; amount: number; currency: string };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
}

interface RazorpayCheckout {
  open(): void;
  on(event: 'payment.failed', handler: (event: { error?: { description?: string } }) => void): void;
}

type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayCheckout;

const loadRazorpayScript = (): Promise<boolean> => {
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

@Component({
  standalone: true,
  imports: [FormsModule, CartTotalComponent, TitleComponent],
  template: `
    <form (ngSubmit)="submit()" class="flex min-h-[80vh] flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:pt-14">
      <div class="flex w-full flex-col gap-4 sm:max-w-[480px]">
        <div class="my-3 text-xl sm:text-2xl"><app-title title1="DELIVERY" title2="INFORMATION" /></div>
        <div class="grid grid-cols-2 gap-3">
          <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="firstName" placeholder="First name" aria-label="First name" [(ngModel)]="formData.firstName" required />
          <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="lastName" placeholder="Last name" aria-label="Last name" [(ngModel)]="formData.lastName" required />
        </div>
        <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="email" name="email" placeholder="Email address" aria-label="Email address" [(ngModel)]="formData.email" required />
        <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="street" placeholder="Street" aria-label="Street" [(ngModel)]="formData.street" required />
        <div class="grid grid-cols-2 gap-3">
          <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="city" placeholder="City" aria-label="City" [(ngModel)]="formData.city" required />
          <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="state" placeholder="State" aria-label="State" [(ngModel)]="formData.state" required />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="zipcode" placeholder="Zipcode" aria-label="Zipcode" [(ngModel)]="formData.zipcode" required />
          <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="text" name="country" placeholder="Country" aria-label="Country" [(ngModel)]="formData.country" required />
        </div>
        <input class="w-full rounded border border-gray-300 px-3.5 py-1.5" type="tel" name="phone" placeholder="Phone" aria-label="Phone" [(ngModel)]="formData.phone" required />
      </div>

      <div class="mt-8">
        <div class="mt-8 min-w-80"><app-cart-total [subtotal]="shop.getCartAmount()" /></div>
        <div class="mt-12">
          <div class="mb-3 text-xl sm:text-2xl"><app-title title1="PAYMENT" title2="METHOD" /></div>
          <div class="flex flex-col gap-3 lg:flex-row">
            <label class="flex cursor-pointer items-center gap-3 border px-3 py-2">
              <input class="sr-only" type="radio" name="paymentMethod" value="stripe" [(ngModel)]="paymentMethod" />
              <span class="h-3.5 w-3.5 rounded-full border" [class.bg-green-400]="paymentMethod === 'stripe'"></span>
              <img class="mx-1 h-5" [src]="assets.stripe" alt="Stripe" />
            </label>
            <label class="flex cursor-pointer items-center gap-3 border px-3 py-2">
              <input class="sr-only" type="radio" name="paymentMethod" value="razorpay" [(ngModel)]="paymentMethod" />
              <span class="h-3.5 w-3.5 rounded-full border" [class.bg-green-400]="paymentMethod === 'razorpay'"></span>
              <img class="mx-1 h-5" [src]="assets.razorpay" alt="Razorpay" />
            </label>
            <label class="flex cursor-pointer items-center gap-3 border px-3 py-2">
              <input class="sr-only" type="radio" name="paymentMethod" value="cod" [(ngModel)]="paymentMethod" />
              <span class="h-3.5 w-3.5 rounded-full border" [class.bg-green-400]="paymentMethod === 'cod'"></span>
              <span class="mx-4 whitespace-nowrap text-sm font-medium text-gray-500">CASH ON DELIVERY</span>
            </label>
          </div>
          <p class="mt-2 text-xs text-gray-500">Online payments are securely processed by Stripe or Razorpay.</p>
        </div>
        <div class="mt-8 w-full text-end">
          <button type="submit" [disabled]="isSubmitting() || shop.cartItems.length === 0" class="bg-black px-16 py-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50">
            {{ isSubmitting() ? 'PLACING ORDER...' : 'PLACE ORDER' }}
          </button>
        </div>
      </div>
    </form>
  `
})
export class PlaceOrderPage {
  readonly assets = ASSETS;
  readonly shop = inject(ShopService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  formData: DeliveryAddress = {
    firstName: '', lastName: '', email: '', street: '',
    city: '', state: '', zipcode: '', country: '', phone: ''
  };
  paymentMethod: 'cod' | 'stripe' | 'razorpay' = 'cod';
  readonly isSubmitting = signal(false);

  async submit(): Promise<void> {
    if (!this.shop.token) {
      this.toast.error('Please sign in before placing an order');
      await this.router.navigate(['/login']);
      return;
    }
    if (this.shop.cartItems.length === 0) {
      this.toast.error('Your cart is empty');
      await this.router.navigate(['/cart']);
      return;
    }

    this.isSubmitting.set(true);
    try {
      if (this.paymentMethod === 'stripe') {
        const response = await firstValueFrom(
          this.http.post<{ success: boolean; message?: string; sessionUrl?: string }>(
            `${this.shop.backendUrl}/api/order/stripe/place`,
            { address: this.formData },
            { headers: this.authHeaders() }
          )
        );
        if (!response.success || !response.sessionUrl) {
          this.toast.error(response.message || 'Unable to start Stripe checkout');
          return;
        }
        window.location.assign(response.sessionUrl);
        return;
      }

      if (this.paymentMethod === 'razorpay') {
        await this.startRazorpayCheckout();
        return;
      }

      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string }>(
          `${this.shop.backendUrl}/api/order/place`,
          { address: this.formData, paymentMethod: this.paymentMethod },
          { headers: this.authHeaders() }
        )
      );
      if (!response.success) {
        this.toast.error(response.message || 'Unable to place order');
        return;
      }
      this.shop.clearCart();
      this.toast.success(response.message || 'Order placed successfully');
      await this.router.navigate(['/orders']);
    } catch (error) {
      this.toast.error(this.errorMessage(error, 'Unable to place order'));
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private async startRazorpayCheckout(): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<RazorpayOrderResponse>(
        `${this.shop.backendUrl}/api/order/razorpay/place`,
        { address: this.formData },
        { headers: this.authHeaders() }
      )
    );
    if (!response.success || !response.keyId || !response.orderId || !response.razorpayOrder?.id) {
      this.toast.error(response.message || 'Unable to start Razorpay checkout');
      return;
    }
    const orderId = response.orderId;

    const scriptLoaded = await loadRazorpayScript();
    const Razorpay = window.Razorpay;
    if (!scriptLoaded || !Razorpay) {
      this.toast.error('Unable to load Razorpay checkout');
      return;
    }

    const checkout = new Razorpay({
      key: response.keyId,
      amount: response.razorpayOrder.amount,
      currency: response.razorpayOrder.currency,
      name: 'Forever',
      description: 'Order payment',
      order_id: response.razorpayOrder.id,
      prefill: {
        name: `${this.formData.firstName} ${this.formData.lastName}`.trim(),
        email: this.formData.email,
        contact: this.formData.phone
      },
      handler: (paymentResponse) => {
        void this.verifyRazorpayPayment(orderId, paymentResponse);
      },
      modal: { ondismiss: () => this.toast.info('Razorpay checkout was closed') },
      theme: { color: '#000000' }
    });
    checkout.on('payment.failed', (event) => {
      this.toast.error(event.error?.description || 'Razorpay payment failed');
    });
    checkout.open();
  }

  private async verifyRazorpayPayment(
    orderId: string,
    paymentResponse: RazorpayPaymentResponse
  ): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string }>(
          `${this.shop.backendUrl}/api/order/razorpay/verify`,
          { orderId, ...paymentResponse },
          { headers: this.authHeaders() }
        )
      );
      if (!response.success) throw new Error(response.message || 'Unable to verify Razorpay payment');
      this.shop.clearCart();
      this.toast.success(response.message || 'Payment verified');
      await this.router.navigate(['/orders']);
    } catch (error) {
      this.toast.error(this.errorMessage(error, 'Unable to verify Razorpay payment'));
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

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}
