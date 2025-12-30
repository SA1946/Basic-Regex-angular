import {Component} from '@angular/core';
import {StoresCreate} from './compoments/stores-create/stores-create';

@Component({
  selector: 'app-root',
  imports: [StoresCreate],
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

}
