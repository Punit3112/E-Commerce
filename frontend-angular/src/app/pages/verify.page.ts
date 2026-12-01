import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ShopService } from '../services/shop.service';
import { ToastService } from '../services/toast.service';

@Component({
  standalone: true,
  template: `
    <div class="border-t py-20 text-center">
      <p role="status" class="text-gray-700">{{ message() }}</p>
    </div>
  `
})
export class VerifyPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly shop = inject(ShopService);
  private readonly toast = inject(ToastService);
  readonly message = signal('Verifying payment...');

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        void this.processPayment(
          params.get('session_id'),
          params.get('orderId'),
          params.get('cancelled') === 'true'
        );
      });
  }

  private async processPayment(
    sessionId: string | null,
    orderId: string | null,
    cancelled: boolean
  ): Promise<void> {
    if (!this.shop.token) {
      await this.router.navigate(['/login']);
      return;
    }
    if (!sessionId || !orderId) {
      this.message.set('This payment verification link is invalid.');
      return;
    }

    try {
      const endpoint = cancelled
        ? '/api/order/stripe/cancel'
        : '/api/order/stripe/verify';
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string }>(
          `${this.shop.backendUrl}${endpoint}`,
          { sessionId, orderId },
          { headers: new HttpHeaders({ Authorization: `Bearer ${this.shop.token}` }) }
        )
      );
      if (!response.success) {
        throw new Error(response.message || 'Unable to process Stripe checkout');
      }
      if (cancelled) {
        this.toast.info('Payment cancelled');
        await this.router.navigate(['/cart']);
        return;
      }

      this.shop.clearCart();
      this.toast.success(response.message || 'Payment verified');
      await this.router.navigate(['/orders']);
    } catch (error) {
      this.message.set(this.errorMessage(error));
      this.toast.error(this.message());
    }
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      return typeof message === 'string' ? message : error.message || 'Unable to process Stripe checkout';
    }
    return error instanceof Error ? error.message : 'Unable to process Stripe checkout';
  }
}
