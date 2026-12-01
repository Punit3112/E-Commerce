import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  template: `
    <div class="text-center">
      <p class="text-2xl font-medium text-gray-800">{{ title }}</p>
      <p class="text-gray-400 mt-3">{{ description }}</p>
      <form (submit)="preventSubmit($event)" class="w-full sm:w-1/2 flex items-center mx-auto gap-3 pl-3 border my-6">
        <input type="email" placeholder="Enter your email" class="w-full sm:flex-1 outline-none" required />
        <button type="submit" class="text-white bg-black text-xs px-10 py-4">Subscribe</button>
      </form>
    </div>
  `
})
export class NewsletterComponent {
  @Input() title = 'Subscribe now and get 10% off your first order!';
  @Input() description = 'Stay updated with our latest news and exclusive offers.';

  preventSubmit(event: Event): void {
    event.preventDefault();
  }
}
