import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Appointment, Doctor, Patient, AvailabilitySlot } from '../../models/clinic.models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Appointment Booking & Management</h1>
          <p class="page-desc">Schedule, reschedule, or cancel outpatient appointments with double-booking prevention.</p>
        </div>
        <button class="btn btn-primary" (click)="openBookingModal()">
          <i class="fa-solid fa-calendar-check"></i> Book New Appointment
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
            <input type="date" class="form-control" [(ngModel)]="filterDate" (change)="loadAppointments()" style="width: 170px;">
          </div>
          <div>
            <label class="form-label" style="margin-bottom: 2px;">Doctor</label>
            <select class="form-control" [(ngModel)]="filterDoctorId" (change)="loadAppointments()" style="width: 240px;">
              <option [ngValue]="null">All Doctors</option>
              <option *ngFor="let doc of doctors" [ngValue]="doc.doctorId">{{ doc.fullName }}</option>
            </select>
          </div>
          <div style="margin-top: 18px;">
            <button class="btn btn-outline" (click)="resetFilters()">Clear Filters</button>
          </div>
        </div>
      </div>

      <!-- Appointments Table -->
      <div class="card">
        <div class="card-title">
          <span>Appointments ({{ appointments.length }})</span>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Appt #</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date & Slot</th>
                <th>Reason for Visit</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of appointments">
                <td><strong>{{ a.appointmentNumber }}</strong></td>
                <td>
                  <strong>{{ a.patient?.fullName || 'Patient #' + a.patientId }}</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">{{ a.patient?.phone }}</div>
                </td>
                <td>
                  {{ a.doctor?.fullName || 'Doctor #' + a.doctorId }}
                  <div style="font-size: 11px; color: var(--text-muted);">{{ a.doctor?.qualification }}</div>
                </td>
                <td>
                  <div>{{ a.appointmentDate }}</div>
                  <div style="font-size: 11.5px; font-weight: 600; color: #0284c7;">
                    {{ a.slot ? (a.slot.startTime + ' - ' + a.slot.endTime) : 'Assigned' }}
                  </div>
                </td>
                <td style="max-width: 220px;">{{ a.reasonForVisit }}</td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': a.status === 'CONFIRMED',
                    'badge-warning': a.status === 'RESCHEDULED',
                    'badge-danger': a.status === 'CANCELLED'
                  }">{{ a.status }}</span>
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-outline btn-sm" (click)="openRescheduleModal(a)" [disabled]="a.status === 'CANCELLED'" style="margin-right: 6px;">
                    <i class="fa-solid fa-arrows-rotate"></i> Reschedule
                  </button>
                  <button class="btn btn-danger-outline btn-sm" (click)="cancelAppointment(a)" [disabled]="a.status === 'CANCELLED'">
                    <i class="fa-solid fa-xmark"></i> Cancel
                  </button>
                </td>
              </tr>
              <tr *ngIf="appointments.length === 0">
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">No appointments found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Booking Modal -->
      <div class="modal-backdrop" *ngIf="showBookingModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">Book Outpatient Appointment</h3>
            <button (click)="showBookingModal = false" style="background: none; border: none; font-size: 16px; cursor: pointer;">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Select Patient *</label>
              <select class="form-control" [(ngModel)]="bookingForm.patientId">
                <option *ngFor="let p of patients" [ngValue]="p.patientId">{{ p.fullName }} ({{ p.patientCode }})</option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Doctor *</label>
                <select class="form-control" [(ngModel)]="bookingForm.doctorId" (change)="onDoctorOrDateChange()">
                  <option *ngFor="let d of doctors" [ngValue]="d.doctorId">{{ d.fullName }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Appointment Date *</label>
                <input type="date" class="form-control" [(ngModel)]="bookingDate" (change)="onDoctorOrDateChange()">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Available Slot *</label>
              <select class="form-control" [(ngModel)]="bookingForm.slotId">
                <option *ngIf="availableSlots.length === 0" [ngValue]="null" disabled>No AVAILABLE slots found for this date & doctor</option>
                <option *ngFor="let s of availableSlots" [ngValue]="s.slotId">
                  {{ s.startTime }} - {{ s.endTime }} (Slot #{{ s.slotId }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Reason for Visit *</label>
              <textarea class="form-control" rows="2" [(ngModel)]="bookingForm.reasonForVisit" placeholder="Describe symptoms or follow-up note..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showBookingModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="submitBooking()" [disabled]="!bookingForm.slotId">Confirm Booking</button>
          </div>
        </div>
      </div>

      <!-- Reschedule Modal -->
      <div class="modal-backdrop" *ngIf="showRescheduleModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">Reschedule Appointment #{{ selectedAppt?.appointmentNumber }}</h3>
            <button (click)="showRescheduleModal = false" style="background: none; border: none; font-size: 16px; cursor: pointer;">&times;</button>
          </div>
          <div class="modal-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
              Current Date: <strong>{{ selectedAppt?.appointmentDate }}</strong> | Slot: <strong>{{ selectedAppt?.slot?.startTime }} - {{ selectedAppt?.slot?.endTime }}</strong>
            </p>

            <div class="form-group">
              <label class="form-label">New Date *</label>
              <input type="date" class="form-control" [(ngModel)]="rescheduleDate" (change)="loadRescheduleSlots()">
            </div>

            <div class="form-group">
              <label class="form-label">Available New Slot *</label>
              <select class="form-control" [(ngModel)]="newSlotId">
                <option *ngIf="rescheduleSlots.length === 0" [ngValue]="null" disabled>No available slots for this date</option>
                <option *ngFor="let s of rescheduleSlots" [ngValue]="s.slotId">
                  {{ s.startTime }} - {{ s.endTime }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Reason for Rescheduling</label>
              <input type="text" class="form-control" [(ngModel)]="rescheduleReason" placeholder="Patient requested change">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showRescheduleModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="submitReschedule()" [disabled]="!newSlotId">Confirm Reschedule</button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  doctors: Doctor[] = [];
  patients: Patient[] = [];

  filterDate: string = new Date().toISOString().substring(0, 10);
  filterDoctorId: number | null = null;

  // Booking State
  showBookingModal = false;
  bookingDate: string = new Date().toISOString().substring(0, 10);
  availableSlots: AvailabilitySlot[] = [];
  bookingForm: Appointment = {
    patientId: 1,
    doctorId: 1,
    slotId: 0,
    appointmentDate: '',
    reasonForVisit: '',
    status: 'CONFIRMED'
  };

  // Reschedule State
  showRescheduleModal = false;
  selectedAppt: Appointment | null = null;
  rescheduleDate: string = new Date().toISOString().substring(0, 10);
  rescheduleSlots: AvailabilitySlot[] = [];
  newSlotId: number | null = null;
  rescheduleReason = '';

  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  constructor(private api: ClinicApiService) {}

  ngOnInit() {
    this.api.getDoctors(true).subscribe(res => {
      this.doctors = res;
      if (res.length > 0) this.bookingForm.doctorId = res[0].doctorId!;
    });
    this.api.getPatients(true).subscribe(res => {
      this.patients = res;
      if (res.length > 0) this.bookingForm.patientId = res[0].patientId!;
    });
    this.loadAppointments();
  }

  loadAppointments() {
    this.api.getAppointments(this.filterDate || undefined, this.filterDoctorId || undefined).subscribe({
      next: (res) => this.appointments = res,
      error: (err) => console.error(err)
    });
  }

  resetFilters() {
    this.filterDate = '';
    this.filterDoctorId = null;
    this.loadAppointments();
  }

  openBookingModal() {
    this.bookingDate = new Date().toISOString().substring(0, 10);
    this.bookingForm = {
      patientId: this.patients.length > 0 ? this.patients[0].patientId! : 1,
      doctorId: this.doctors.length > 0 ? this.doctors[0].doctorId! : 1,
      slotId: 0,
      appointmentDate: this.bookingDate,
      reasonForVisit: 'General Outpatient Consultation',
      status: 'CONFIRMED'
    };
    this.onDoctorOrDateChange();
    this.showBookingModal = true;
  }

  onDoctorOrDateChange() {
    this.bookingForm.slotId = 0;
    this.api.getSlots(this.bookingForm.doctorId, this.bookingDate, 'AVAILABLE').subscribe(slots => {
      this.availableSlots = slots;
      if (slots.length > 0) {
        this.bookingForm.slotId = slots[0].slotId!;
      }
    });
  }

  submitBooking() {
    this.bookingForm.appointmentDate = this.bookingDate;
    this.api.bookAppointment(this.bookingForm).subscribe({
      next: () => {
        this.triggerAlert('Appointment booked successfully! Slot reserved.', 'success');
        this.showBookingModal = false;
        this.loadAppointments();
      },
      error: (err) => {
        this.triggerAlert(err.error?.message || 'Double booking rejected or slot conflict occurred.', 'error');
      }
    });
  }

  openRescheduleModal(a: Appointment) {
    this.selectedAppt = a;
    this.rescheduleDate = a.appointmentDate;
    this.newSlotId = null;
    this.rescheduleReason = '';
    this.loadRescheduleSlots();
    this.showRescheduleModal = true;
  }

  loadRescheduleSlots() {
    if (!this.selectedAppt) return;
    this.api.getSlots(this.selectedAppt.doctorId, this.rescheduleDate, 'AVAILABLE').subscribe(slots => {
      this.rescheduleSlots = slots;
      if (slots.length > 0) this.newSlotId = slots[0].slotId!;
    });
  }

  submitReschedule() {
    if (!this.selectedAppt || !this.newSlotId) return;
    this.api.rescheduleAppointment(this.selectedAppt.appointmentId!, this.newSlotId, this.rescheduleReason).subscribe({
      next: () => {
        this.triggerAlert('Appointment rescheduled! Previous slot released and new slot reserved.', 'success');
        this.showRescheduleModal = false;
        this.loadAppointments();
      },
      error: (err) => {
        this.triggerAlert(err.error?.message || 'Failed to reschedule appointment', 'error');
      }
    });
  }

  cancelAppointment(a: Appointment) {
    if (confirm(`Cancel appointment ${a.appointmentNumber}? The reserved slot will be released back to AVAILABLE status.`)) {
      this.api.cancelAppointment(a.appointmentId!).subscribe({
        next: () => {
          this.triggerAlert(`Appointment cancelled and slot released back to pool.`, 'success');
          this.loadAppointments();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Cancellation failed', 'error')
      });
    }
  }

  triggerAlert(msg: string, type: 'success' | 'error') {
    this.alertMessage = msg;
    this.alertType = type;
    setTimeout(() => this.alertMessage = '', 5000);
  }
}
