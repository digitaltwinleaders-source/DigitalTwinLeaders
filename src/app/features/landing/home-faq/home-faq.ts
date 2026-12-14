import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME_FAQ_QUESTIONS, MEMBERSHIP_FAQS, MembershipFaq } from '../../../core/data/membership.data';

@Component({
  selector: 'app-home-faq',
  imports: [RouterLink],
  templateUrl: './home-faq.html'
})
export class HomeFaq {
  faqs: MembershipFaq[] = HOME_FAQ_QUESTIONS
    .map(question => MEMBERSHIP_FAQS.find(faq => faq.question === question))
    .filter((faq): faq is MembershipFaq => !!faq);
}
