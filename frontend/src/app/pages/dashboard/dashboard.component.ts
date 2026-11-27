import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClinicApiService } from '../../services/clinic-api.service';
import { DashboardStats, Appointment, AvailabilitySlot } from '../../models/clinic.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Clinic Administration Dashboard</h1>
          <p class="page-desc">Real-time outpatient appointment scheduling status and slot utilization summary.</p>
        </div>
        <div style="display: flex; gap: 12px; align-items: center;">
          <input type="date" class="form-control" [(ngModel)]="selectedDate" (change)="loadData()" style="width: 160px;">
          <a routerLink="/appointments" class="btn btn-primary">
            <i class="fa-solid fa-plus"></i> Book Appointment
          </a>
        </div>
      </div>

      <!-- Stat Cards -->
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 24px;">
        <div class="card" style="margin-bottom: 0;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Today's Confirmed</div>
          <div style="font-size: 28px; font-weight: 700; color: #0284c7; margin-top: 6px;">{{ stats?.confirmedAppointmentsToday || 0 }}</div>
          <div style="font-size: 11.5px; color: var(--text-subtle); margin-top: 4px;">Scheduled visits</div>
        </div>

        <div class="card" style="margin-bottom: 0;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Slot Utilization</div>
          <div style="font-size: 28px; font-weight: 700; color: #10b981; margin-top: 6px;">{{ stats?.slotUtilizationPercentage || 0 }}%</div>
          <div style="font-size: 11.5px; color: var(--text-subtle); margin-top: 4px;">{{ stats?.bookedSlotsToday || 0 }} of {{ stats?.totalSlotsToday || 0 }} slots booked</div>
        </div>

        <div class="card" style="margin-bottom: 0;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Available Slots</div>
          <div style="font-size: 28px; font-weight: 700; color: #0f172a; margin-top: 6px;">{{ stats?.availableSlotsToday || 0 }}</div>
          <div style="font-size: 11.5px; color: var(--text-subtle); margin-top: 4px;">Open for new booking</div>
        </div>

        <div class="card" style="margin-bottom: 0;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Cancelled / Released</div>
          <div style="font-size: 28px; font-weight: 700; color: #ef4444; margin-top: 6px;">{{ stats?.cancelledAppointmentsToday || 0 }}</div>
          <div style="font-size: 11.5px; color: var(--text-subtle); margin-top: 4px;">Released slots back to pool</div>
        </div>
      </div>

      <!-- Main Section: Today's Appointments & Slots -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px;">
        <div class="card">
          <div class="card-title">
            <span><i class="fa-solid fa-list-check" style="margin-right: 8px; color: var(--primary);"></i> Scheduled Consultations</span>
            <span style="font-size: 12px; font-weight: normal; color: var(--text-muted);">Date: {{ selectedDate }}</span>
          </div>

          <div *ngIf="loading" style="padding: 20px; text-align: center; color: var(--text-muted);">Loading records...</div>

          <div *ngIf="!loading && appointments.length === 0" style="padding: 30px; text-align: center; color: var(--text-muted);">
            No appointments scheduled for this date.
          </div>

          <div *ngIf="!loading && appointments.length > 0" class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Appt #</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let a of appointments">
                  <td><strong>{{ a.appointmentNumber }}</strong></td>
                  <td>{{ a.patient?.fullName || 'Patient #' + a.patientId }}</td>
                  <td>{{ a.doctor?.fullName || 'Doctor #' + a.doctorId }}</td>
                  <td>{{ a.slot ? (a.slot.startTime + ' - ' + a.slot.endTime) : 'Scheduled' }}</td>
                  <td>
                    <span class="badge" [ngClass]="{
                      'badge-success': a.status === 'CONFIRMED',
                      'badge-warning': a.status === 'RESCHEDULED',
                      'badge-danger': a.status === 'CANCELLED'
                    }">{{ a.status }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span><i class="fa-regular fa-clock" style="margin-right: 8px; color: var(--primary);"></i> Daily Slot Utilization</span>
          </div>

          <div *ngIf="slots.length === 0" style="padding: 20px; text-align: center; color: var(--text-muted);">
            No slots defined for this date.
          </div>

          <div *ngIf="slots.length > 0" style="display: flex; flex-direction: column; gap: 10px;">
            <div *ngFor="let s of slots" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border: 1px solid var(--border-color); border-radius: 6px;">
              <div>
                <div style="font-weight: 600; font-size: 13px;">{{ s.startTime }} - {{ s.endTime }}</div>
                <div style="font-size: 11px; color: var(--text-muted);">{{ s.doctor?.fullName || 'Doctor ID: ' + s.doctorId }}</div>
              </div>
              <span class="badge" [ngClass]="{
                'badge-success': s.slotStatus === 'AVAILABLE',
                'badge-secondary': s.slotStatus === 'BOOKED',
                'badge-danger': s.slotStatus === 'CANCELLED'
              }">{{ s.slotStatus }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  selectedDate: string = new Date().toISOString().substring(0, 10);
  stats: DashboardStats | null = null;
  appointments: Appointment[] = [];
  slots: AvailabilitySlot[] = [];
  loading = false;

  constructor(private api: ClinicApiService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.api.getDashboardStats(this.selectedDate).subscribe({
      next: (res) => { this.stats = res; },
      error: (err) => console.error(err)
    });

    this.api.getAppointments(this.selectedDate).subscribe({
      next: (res) => { this.appointments = res; this.loading = false; },
      error: (err) => { console.error(err); this.loading = false; }
    });

    this.api.getSlots(undefined, this.selectedDate).subscribe({
      next: (res) => { this.slots = res; },
      error: (err) => console.error(err)
    });
  }
}
