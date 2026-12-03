import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavBar } from './layout/nav-bar/nav-bar';
import { PiedDePage } from './layout/pied-de-page/pied-de-page';
import { MessageService } from './shared/messages/message.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBar, PiedDePage],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly messages = inject(MessageService);
}
