import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";
import { Subscribe } from '../../../shared/components/subscribe/subscribe';

@Component({
  selector: 'app-join',
  imports: [RouterLink, Subscribe],
  templateUrl: './join.html'
})
export class Join {}
