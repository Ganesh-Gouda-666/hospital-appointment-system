import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Doctor, AvailabilitySlot } from '../../models/clinic.models';

@Component({
  selector: 'app-slots',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Doctor Availability Slot Management</h1>
          <p class="page-desc">Define, view, and organize consultation slots for outpatient doctors.</p>
        </div>
        <button class="btn btn-primary" (click)="openSlotModal()">
          <i class="fa-solid fa-calendar-plus"></i> Add Availability Slot
        </button>
      </div>

      <div *ngIf="alertMessage" [ngClass]="alertType === 'error' ? 'alert alert-danger' : 'alert alert-success'">
        <i [ngClass]="alertType === 'error' ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-check'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <!-- Filters -->
      <div class="card" style="padding: 16px 20px;">
        <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
          <div>
            <label class="form-label" style="margin-bottom: 2px;">Filter Date</label>
            <input type="date" class="form-control" [(ngModel)]="filterDate" (change)="loadSlots()" style="width: 170px;">
          </div>
          <div>
            <label class="form-label" style="margin-bottom: 2px;">Doctor</label>
            <select class="form-control" [(ngModel)]="filterDoctorId" (change)="loadSlots()" style="width: 240px;">
              <option [ngValue]="null">All Doctors</option>
              <option *ngFor="let doc of doctors" [ngValue]="doc.doctorId">{{ doc.fullName }} ({{ doc.doctorCode }})</option>
            </select>
          </div>
          <div>
            <label class="form-label" style="margin-bottom: 2px;">Status</label>
            <select class="form-control" [(ngModel)]="filterStatus" (change)="loadSlots()" style="width: 160px;">
              <option [ngValue]="null">All Statuses</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="BOOKED">BOOKED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div style="margin-top: 18px;">
            <button class="btn btn-outline" (click)="resetFilters()">Reset Filters</button>
          </div>
        </div>
      </div>

      <!-- Slots Grid / Table -->
      <div class="card">
        <div class="card-title">
          <span>Configured Slots ({{ slots.length }})</span>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Slot ID</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time Window</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of slots">
                <td>#{{ s.slotId }}</td>
                <td>
                  <strong>{{ s.doctor?.fullName || getDoctorName(s.doctorId) }}</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">{{ s.doctor?.qualification }}</div>
                </td>
                <td>{{ s.slotDate }}</td>
                <td><span style="font-weight: 600;">{{ s.startTime }}</span> to <span style="font-weight: 600;">{{ s.endTime }}</span></td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': s.slotStatus === 'AVAILABLE',
                    'badge-secondary': s.slotStatus === 'BOOKED',
                    'badge-danger': s.slotStatus === 'CANCELLED'
                  }">{{ s.slotStatus }}</span>
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-danger-outline btn-sm" (click)="deleteSlot(s)" [disabled]="s.slotStatus === 'BOOKED'">
                    <i class="fa-solid fa-trash"></i> Delete
                  </button>
                </td>
              </tr>
              <tr *ngIf="slots.length === 0">
                <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">No availability slots found for selected criteria.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Slot Modal -->
      <div class="modal-backdrop" *ngIf="showModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">Create Availability Slot</h3>
            <button (click)="showModal = false" style="background: none; border: none; font-size: 16px; cursor: pointer;">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Doctor *</label>
              <select class="form-control" [(ngModel)]="slotForm.doctorId">
                <option *ngFor="let doc of doctors" [ngValue]="doc.doctorId">{{ doc.fullName }} ({{ doc.qualification }})</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Date *</label>
              <input type="date" class="form-control" [(ngModel)]="slotForm.slotDate">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Start Time *</label>
                <input type="time" class="form-control" [(ngModel)]="slotForm.startTime">
              </div>
              <div class="form-group">
                <label class="form-label">End Time *</label>
                <input type="time" class="form-control" [(ngModel)]="slotForm.endTime">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="saveSlot()">Create Slot</button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class SlotsComponent implements OnInit {
  doctors: Doctor[] = [];
  slots: AvailabilitySlot[] = [];

  filterDate: string = new Date().toISOString().substring(0, 10);
  filterDoctorId: number | null = null;
  filterStatus: string | null = null;

  showModal = false;
  slotForm: AvailabilitySlot = {
    doctorId: 1,
    slotDate: new Date().toISOString().substring(0, 10),
    startTime: '10:00',
    endTime: '10:30',
    slotStatus: 'AVAILABLE'
  };

  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  constructor(private api: ClinicApiService) {}

  ngOnInit() {
    this.api.getDoctors(true).subscribe(res => {
      this.doctors = res;
      if (res.length > 0) this.slotForm.doctorId = res[0].doctorId!;
    });
    this.loadSlots();
  }

  loadSlots() {
    this.api.getSlots(
      this.filterDoctorId || undefined,
      this.filterDate || undefined,
      this.filterStatus || undefined
    ).subscribe({
      next: (res) => this.slots = res,
      error: (err) => console.error(err)
    });
  }

  resetFilters() {
    this.filterDate = '';
    this.filterDoctorId = null;
    this.filterStatus = null;
    this.loadSlots();
  }

  getDoctorName(id: number): string {
    const doc = this.doctors.find(d => d.doctorId === id);
    return doc ? doc.fullName : 'Doctor #' + id;
  }

  openSlotModal() {
    this.slotForm = {
      doctorId: this.doctors.length > 0 ? this.doctors[0].doctorId! : 1,
      slotDate: new Date().toISOString().substring(0, 10),
      startTime: '09:00',
      endTime: '09:30',
      slotStatus: 'AVAILABLE'
    };
    this.showModal = true;
  }

  saveSlot() {
    // Format times with seconds if needed
    let start = this.slotForm.startTime;
    let end = this.slotForm.endTime;
    if (start.length === 5) start += ':00';
    if (end.length === 5) end += ':00';

    const payload: AvailabilitySlot = {
      ...this.slotForm,
      startTime: start,
      endTime: end
    };

    this.api.createSlot(payload).subscribe({
      next: () => {
        this.triggerAlert('Doctor slot created successfully', 'success');
        this.showModal = false;
        this.loadSlots();
      },
      error: (err) => this.triggerAlert(err.error?.message || 'Failed to create slot', 'error')
    });
  }

  deleteSlot(s: AvailabilitySlot) {
    if (confirm(`Delete slot ${s.startTime} - ${s.endTime}?`)) {
      this.api.deleteSlot(s.slotId!).subscribe({
        next: () => {
          this.triggerAlert('Slot deleted', 'success');
          this.loadSlots();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Cannot delete booked slot', 'error')
      });
    }
  }

  triggerAlert(msg: string, type: 'success' | 'error') {
    this.alertMessage = msg;
    this.alertType = type;
    setTimeout(() => this.alertMessage = '', 5000);
  }
}
