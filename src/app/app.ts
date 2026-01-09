import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineComponent } from './components/timeline/timeline.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TimelineComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
