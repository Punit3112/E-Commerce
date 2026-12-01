import { Component } from '@angular/core';
import { ASSETS } from '../assets';
import { NewsletterComponent } from '../components/newsletter.component';
import { TitleComponent } from '../components/title.component';

@Component({
  standalone: true,
  imports: [NewsletterComponent, TitleComponent],
  template: `
    <div>
      <div class="border-t pt-8 text-center text-2xl">
        <app-title title1="ABOUT" title2="US" />
      </div>

      <div class="my-10 flex flex-col gap-16 md:flex-row">
        <img class="w-full md:max-w-[450px]" [src]="assets.about" alt="About Forever" />
        <div class="flex flex-col justify-center gap-6 text-gray-600 md:w-2/4">
          <p>Forever was born out of a passion for innovation and a desire to revolutionize the way people shop online. Our journey began with a simple idea: to provide a platform where customers can easily discover, explore, and purchase a wide range of products from the comfort of their homes.</p>
          <p>Since our inception, we&apos;ve worked tirelessly to curate a diverse selection of high-quality products that cater to every taste and preference. From fashion and beauty to electronics and home essentials, we offer an extensive collection sourced from trusted brands and suppliers.</p>
          <b class="text-gray-800">Our Mission</b>
          <p>Our mission at Forever is to empower customers with choice, convenience, and confidence. We&apos;re dedicated to providing a seamless shopping experience that exceeds expectations, from browsing and ordering to delivery and beyond.</p>
        </div>
      </div>

      <div class="py-4 text-xl">
        <app-title title1="WHY" title2="CHOOSE US" />
      </div>
      <div class="mb-20 flex flex-col text-sm md:flex-row">
        <div class="flex flex-col gap-5 border px-10 py-8 sm:py-20 md:px-16">
          <b>Quality Assurance:</b>
          <p class="text-gray-600">We meticulously select and vet each product to ensure it meets our stringent quality standards.</p>
        </div>
        <div class="flex flex-col gap-5 border px-10 py-8 sm:py-20 md:px-16">
          <b>Convenience:</b>
          <p class="text-gray-600">With our user-friendly interface and hassle-free ordering process, shopping has never been easier.</p>
        </div>
        <div class="flex flex-col gap-5 border px-10 py-8 sm:py-20 md:px-16">
          <b>Exceptional Customer Service:</b>
          <p class="text-gray-600">Our team of dedicated professionals is here to assist you every step of the way, ensuring your satisfaction is our top priority.</p>
        </div>
      </div>

      <app-newsletter title="Subscribe now &amp; get 20% off" description="Lorem Ipsum is simply dummy text of the printing and typesetting industry." />
    </div>
  `
})
export class AboutPage {
  readonly assets = ASSETS;
}
