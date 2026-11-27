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
          <div class="brand-icon">
            <i class="fa-solid fa-hospital"></i>
          </div>
          <div>
            <div class="brand-title">ClinicCare Admin</div>
            <div class="brand-subtitle">Outpatient Scheduling</div>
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

        <div style="padding: 16px 20px; border-top: 1px solid #1e293b; font-size: 11.5px; color: #64748b;">
          <div><i class="fa-solid fa-circle" style="color: #10b981; font-size: 8px;"></i> MySQL Connected</div>
          <div style="margin-top: 4px;">Spring Boot REST active</div>
        </div>
      </aside>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent {}
