import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-container">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z"/>
            </svg>
          </div>
          <div>
            <div class="brand-title">ClinicCare</div>
            <div class="brand-subtitle">Outpatient Administration</div>
          </div>
        </div>

        <ul class="nav-menu">
          <li class="nav-item">
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
              <i class="fa-solid fa-chart-pie"></i>
              <span>Dashboard</span>
            </a>
          </li>
          <li class="nav-item">
            <a routerLink="/directory" routerLinkActive="active" class="nav-link">
              <i class="fa-solid fa-sitemap"></i>
              <span>Departments & Doctors</span>
            </a>
          </li>
          <li class="nav-item">
            <a routerLink="/patients" routerLinkActive="active" class="nav-link">
              <i class="fa-solid fa-users"></i>
              <span>Patient Directory</span>
            </a>
          </li>
          <li class="nav-item">
            <a routerLink="/slots" routerLinkActive="active" class="nav-link">
              <i class="fa-regular fa-calendar-check"></i>
              <span>Doctor Availability</span>
            </a>
          </li>
          <li class="nav-item">
            <a routerLink="/appointments" routerLinkActive="active" class="nav-link">
              <i class="fa-solid fa-notes-medical"></i>
              <span>Appointments</span>
            </a>
          </li>
        </ul>
      </aside>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent {}
