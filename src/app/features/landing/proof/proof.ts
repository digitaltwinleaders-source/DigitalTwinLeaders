import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MEMBER_QUOTES } from '../../../core/data/membership.data';

const FEATURED_QUOTE_NAMES = ['Mohamed Omar', 'Theodoros Kakardakos'];

@Component({
  selector: 'app-proof',
  imports: [RouterLink],
  templateUrl: './proof.html'
})
export class Proof {
  quotes = MEMBER_QUOTES.filter(quote => FEATURED_QUOTE_NAMES.includes(quote.name));
}
