import { Component } from '@angular/core';
import { Subscribe } from '../../../shared/components/subscribe/subscribe';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hero',
  imports: [Subscribe, RouterLink],
  templateUrl: './hero.html'
})
export class Hero {}
