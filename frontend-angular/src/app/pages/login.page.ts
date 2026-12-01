import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ShopService } from '../services/shop.service';
import { ToastService } from '../services/toast.service';

type LoginState = 'Sign Up' | 'Login';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (shop.token) {
      <div class="mx-auto mt-14 flex w-[90%] flex-col items-center gap-4 text-gray-800 sm:max-w-96">
        <p class="text-sm">You are already signed in.</p>
        <button type="button" class="bg-black px-8 py-2 font-light text-white" (click)="goHome()">Continue shopping</button>
      </div>
    } @else {
      <form (ngSubmit)="submit()" class="mx-auto mt-14 flex w-[90%] flex-col items-center gap-4 text-gray-800 sm:max-w-96">
        <div class="mb-2 mt-10 inline-flex items-center gap-2">
          <p class="prata-regular text-3xl">{{ currentState }}</p>
          <hr class="h-[1.5px] w-8 border-none bg-gray-800" />
        </div>

        @if (currentState !== 'Login') {
          <input class="w-full border border-gray-800 px-3 py-2" type="text" name="name" placeholder="Name" aria-label="Name" autocomplete="name" [(ngModel)]="name" required />
        }
        <input class="w-full border border-gray-800 px-3 py-2" type="email" name="email" placeholder="Email" aria-label="Email" autocomplete="email" [(ngModel)]="email" required />
        <input class="w-full border border-gray-800 px-3 py-2" type="password" name="password" placeholder="Password" aria-label="Password" [autocomplete]="currentState === 'Login' ? 'current-password' : 'new-password'" [attr.minlength]="currentState === 'Sign Up' ? 8 : null" [(ngModel)]="password" required />

        <div class="mt-[-8px] flex w-full justify-between text-sm">
          <button type="button" class="cursor-pointer border-0 bg-transparent p-0">Forgot your password?</button>
          @if (currentState === 'Login') {
            <button type="button" (click)="currentState = 'Sign Up'" class="cursor-pointer border-0 bg-transparent p-0">Create account</button>
          } @else {
            <button type="button" (click)="currentState = 'Login'" class="cursor-pointer border-0 bg-transparent p-0">Login Here</button>
          }
        </div>

        <button class="mt-2 bg-black px-8 py-2 font-light text-white disabled:opacity-60" type="submit" [disabled]="isSubmitting()">
          {{ isSubmitting() ? 'PLEASE WAIT...' : currentState }}
        </button>
      </form>
    }
  `
})
export class LoginPage {
  readonly shop = inject(ShopService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  currentState: LoginState = 'Sign Up';
  name = '';
  email = '';
  password = '';
  readonly isSubmitting = signal(false);

  async submit(): Promise<void> {
    const isSignUp = this.currentState === 'Sign Up';
    const endpoint = isSignUp ? '/api/user/register' : '/api/user/login';
    const body = isSignUp
      ? { name: this.name, email: this.email, password: this.password }
      : { email: this.email, password: this.password };

    this.isSubmitting.set(true);
    try {
      const response = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string; token?: string }>(
          `${this.shop.backendUrl}${endpoint}`,
          body
        )
      );
      if (!response.success || typeof response.token !== 'string') {
        this.toast.error(response.message || 'Unable to authenticate');
        return;
      }
      this.shop.setToken(response.token);
      this.toast.success(isSignUp ? 'Account created successfully' : 'Signed in successfully');
      await this.router.navigate(['/']);
    } catch (error) {
      this.toast.error(this.errorMessage(error));
    } finally {
      this.isSubmitting.set(false);
    }
  }

  goHome(): void {
    void this.router.navigate(['/']);
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      return typeof message === 'string' ? message : error.message || 'Unable to authenticate';
    }
    return error instanceof Error ? error.message : 'Unable to authenticate';
  }
}
