import { Component } from '@angular/core';
import { ASSETS } from '../assets';
import { NewsletterComponent } from '../components/newsletter.component';
import { TitleComponent } from '../components/title.component';

@Component({
  standalone: true,
  imports: [NewsletterComponent, TitleComponent],
  template: `
    <div>
      <div class="border-t pt-10 text-center text-2xl">
        <app-title title1="CONTACT" title2="US" />
      </div>
      <div class="my-10 mb-28 flex flex-col justify-center gap-10 md:flex-row">
        <img class="w-full md:max-w-[480px]" [src]="assets.contact" alt="Our store workspace" />
        <div class="flex flex-col items-start justify-center gap-6">
          <p class="text-xl font-semibold text-gray-600">Our Store</p>
          <p class="text-gray-500">54709 Willms Station<br />Suite 350, Washington, USA</p>
          <p class="text-gray-500">Tel: (415) 555-0132<br />Email: admin&#64;forever.com</p>
          <p class="text-xl font-semibold text-gray-600">Careers at Forever</p>
          <p class="text-gray-500">Learn more about our teams and job openings.</p>
          <button type="button" class="border border-black px-8 py-4 text-sm transition-all duration-500 hover:bg-black hover:text-white">Explore Jobs</button>
        </div>
      </div>
      <app-newsletter />
    </div>
  `
})
export class ContactPage {
  readonly assets = ASSETS;
}
