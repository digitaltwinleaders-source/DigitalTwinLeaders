import { Component } from '@angular/core';

@Component({
  selector: 'app-community',
  imports: [],
  templateUrl: './community.html'
})
export class Community {
  get sectors(): string {
    return this.cardList.map(card => card.title).join(', ');
  }

  cardList = [
    {
      title: 'Smart Cities',
      icon: 'buildings'
    },
    {
      title: 'Energy',
      icon: 'lightning-charge'
    },
    {
      title: 'Transportation',
      icon: 'bus-front'
    },
    {
      title: 'Manufacturing',
      icon: 'house-gear'
    },
    {
      title: 'Academia',
      icon: 'mortarboard'
    },
    {
      title: 'Enterprise',
      icon: 'suitcase-lg'
    }
  ];
}
