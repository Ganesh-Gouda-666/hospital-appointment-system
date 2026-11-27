import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Patient } from '../../models/clinic.models';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Patient Registration & Directory</h1>
          <p class="page-desc">Maintain patient master records, demographic information, and outpatient registration status.</p>
        </div>
        <button class="btn btn-primary" (click)="openPatientModal()">
          <i class="fa-solid fa-user-plus"></i> Register New Patient
        </button>
      </div>

      <div *ngIf="alertMessage" [ngClass]="alertType === 'error' ? 'alert alert-danger' : 'alert alert-success'">
        <i [ngClass]="alertType === 'error' ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-check'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <div style="margin-bottom: 20px;">
        <input type="text" class="form-control" [(ngModel)]="searchQuery" (input)="filterPatients()" placeholder="Search patient by name, code or phone number..." style="max-width: 400px;">
      </div>

      <div class="card">
        <div class="card-title">
          <span>Registered Patients ({{ filteredPatients.length }})</span>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Patient Code</th>
                <th>Full Name</th>
                <th>DOB / Gender</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of filteredPatients">
                <td><strong>{{ p.patientCode }}</strong></td>
                <td>{{ p.fullName }}</td>
                <td>{{ p.dateOfBirth }} ({{ p.gender }})</td>
                <td>{{ p.phone }}</td>
                <td>{{ p.email }}</td>
                <td style="max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ p.address }}</td>
                <td>
                  <span class="badge" [ngClass]="p.active ? 'badge-success' : 'badge-secondary'">
                    {{ p.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-outline btn-sm" (click)="editPatient(p)" style="margin-right: 6px;">
                    <i class="fa-solid fa-pen-to-square"></i> Edit
                  </button>
                  <button class="btn btn-danger-outline btn-sm" (click)="deleteOrDeactivatePatient(p)">
                    <i class="fa-solid fa-user-xmark"></i> Deactivate
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredPatients.length === 0">
                <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">No patients found matching query.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Patient Modal -->
      <div class="modal-backdrop" *ngIf="showModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ editingPatientId ? 'Update Patient Record' : 'Register New Patient' }}</h3>
            <button (click)="showModal = false" style="background: none; border: none; font-size: 16px; cursor: pointer;">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Patient Code *</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.patientCode" placeholder="PAT-1005">
              </div>
              <div class="form-group">
                <label class="form-label">Date of Birth *</label>
                <input type="date" class="form-control" [(ngModel)]="patientForm.dateOfBirth">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.fullName" placeholder="Jane Doe">
              </div>
              <div class="form-group">
                <label class="form-label">Gender *</label>
                <select class="form-control" [(ngModel)]="patientForm.gender">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Phone *</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.phone" placeholder="+1-555-010-0000">
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-control" [(ngModel)]="patientForm.email" placeholder="patient@example.com">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Residential Address *</label>
              <input type="text" class="form-control" [(ngModel)]="patientForm.address" placeholder="123 Health Ave, Suite 100">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="savePatient()">Save Patient</button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  searchQuery = '';

  showModal = false;
  editingPatientId: number | null = null;
  patientForm: Patient = {
    patientCode: '',
    fullName: '',
    dateOfBirth: '1990-01-01',
    gender: 'Male',
    phone: '',
    email: '',
    address: ''
  };

  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  constructor(private api: ClinicApiService) {}

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.api.getPatients().subscribe(res => {
      this.patients = res;
      this.filterPatients();
    });
  }

  filterPatients() {
    if (!this.searchQuery) {
      this.filteredPatients = [...this.patients];
      return;
    }
    const q = this.searchQuery.toLowerCase();
    this.filteredPatients = this.patients.filter(p =>
      p.fullName.toLowerCase().includes(q) ||
      p.patientCode.toLowerCase().includes(q) ||
      p.phone.includes(q)
    );
  }

  openPatientModal() {
    this.editingPatientId = null;
    this.patientForm = {
      patientCode: 'PAT-' + Math.floor(1000 + Math.random() * 9000),
      fullName: '',
      dateOfBirth: '1995-05-15',
      gender: 'Female',
      phone: '',
      email: '',
      address: ''
    };
    this.showModal = true;
  }

  editPatient(p: Patient) {
    this.editingPatientId = p.patientId!;
    this.patientForm = { ...p };
    this.showModal = true;
  }

  savePatient() {
    if (this.editingPatientId) {
      this.api.updatePatient(this.editingPatientId, this.patientForm).subscribe({
        next: () => {
          this.triggerAlert('Patient details updated successfully', 'success');
          this.showModal = false;
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Failed to update patient', 'error')
      });
    } else {
      this.api.createPatient(this.patientForm).subscribe({
        next: () => {
          this.triggerAlert('Patient registered successfully', 'success');
          this.showModal = false;
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Failed to register patient', 'error')
      });
    }
  }

  deleteOrDeactivatePatient(p: Patient) {
    if (confirm(`Deactivate patient ${p.fullName}? If appointments exist, patient will be deactivated to preserve history.`)) {
      this.api.deletePatient(p.patientId!).subscribe({
        next: () => {
          this.triggerAlert('Patient record deactivated/removed according to history policy', 'success');
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Action failed', 'error')
      });
    }
  }

  triggerAlert(msg: string, type: 'success' | 'error') {
    this.alertMessage = msg;
    this.alertType = type;
    setTimeout(() => this.alertMessage = '', 5000);
  }
}
