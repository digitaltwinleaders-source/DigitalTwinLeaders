import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-join-cta',
  imports: [RouterLink],
  templateUrl: './join-cta.html'
})
export class JoinCta {
  heading = input('Your expertise can count for more than one project.');
  body = input('Publish under your own name, get listed publicly, and plan a digital twin project with a method.');
}
