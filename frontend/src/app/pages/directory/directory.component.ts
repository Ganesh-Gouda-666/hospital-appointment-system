import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Department, Doctor } from '../../models/clinic.models';

@Component({
  selector: 'app-directory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Department & Doctor Directory</h1>
          <p class="page-desc">Master data management for hospital clinical departments and medical practitioners.</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-outline" (click)="openDeptModal()">
            <i class="fa-solid fa-plus"></i> Add Department
          </button>
          <button class="btn btn-primary" (click)="openDoctorModal()">
            <i class="fa-solid fa-user-doctor"></i> Add Doctor
          </button>
        </div>
      </div>

      <div *ngIf="alertMessage" [ngClass]="alertType === 'error' ? 'alert alert-danger' : 'alert alert-success'">
        <i [ngClass]="alertType === 'error' ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-check'"></i>
        <span>{{ alertMessage }}</span>
      </div>

      <!-- Tabs / Filters -->
      <div style="display: flex; gap: 16px; margin-bottom: 20px; align-items: center;">
        <input type="text" class="form-control" [(ngModel)]="searchQuery" (input)="filterDoctors()" placeholder="Search doctor by name or code..." style="max-width: 320px;">
        <select class="form-control" [(ngModel)]="selectedDeptFilter" (change)="filterDoctors()" style="max-width: 220px;">
          <option [ngValue]="null">All Departments</option>
          <option *ngFor="let d of departments" [ngValue]="d.departmentId">{{ d.departmentName }}</option>
        </select>
      </div>

      <!-- Doctors Table -->
      <div class="card">
        <div class="card-title">
          <span>Medical Practitioners ({{ filteredDoctors.length }})</span>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Doctor Name</th>
                <th>Qualification</th>
                <th>Department</th>
                <th>Contact</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let doc of filteredDoctors">
                <td><strong>{{ doc.doctorCode }}</strong></td>
                <td>{{ doc.fullName }}</td>
                <td>{{ doc.qualification }}</td>
                <td>{{ doc.department?.departmentName || getDeptName(doc.departmentId) }}</td>
                <td>
                  <div>{{ doc.email }}</div>
                  <div style="font-size: 11px; color: var(--text-muted);">{{ doc.phone }}</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="doc.active ? 'badge-success' : 'badge-secondary'">
                    {{ doc.active ? 'Active' : 'Deactivated' }}
                  </span>
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-outline btn-sm" (click)="editDoctor(doc)" style="margin-right: 6px;">
                    <i class="fa-solid fa-pen-to-square"></i> Edit
                  </button>
                  <button class="btn btn-danger-outline btn-sm" (click)="deleteOrDeactivateDoctor(doc)">
                    <i class="fa-solid fa-ban"></i> Deactivate
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredDoctors.length === 0">
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">No doctor records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Departments List -->
      <div class="card">
        <div class="card-title">
          <span>Hospital Departments</span>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Department Name</th>
                <th>Location</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of departments">
                <td><strong>{{ d.departmentCode }}</strong></td>
                <td>{{ d.departmentName }}</td>
                <td>{{ d.location }}</td>
                <td>
                  <span class="badge" [ngClass]="d.active ? 'badge-success' : 'badge-secondary'">
                    {{ d.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-outline btn-sm" (click)="editDept(d)" style="margin-right: 6px;">Edit</button>
                  <button class="btn btn-danger-outline btn-sm" (click)="deleteOrDeactivateDept(d)">Deactivate</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Doctor Modal -->
      <div class="modal-backdrop" *ngIf="showDoctorModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ editingDoctorId ? 'Edit Doctor Record' : 'Register New Doctor' }}</h3>
            <button (click)="showDoctorModal = false" style="background: none; border: none; font-size: 16px; cursor: pointer;">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Doctor Code *</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.doctorCode" placeholder="e.g. DOC-106">
              </div>
              <div class="form-group">
                <label class="form-label">Department *</label>
                <select class="form-control" [(ngModel)]="doctorForm.departmentId">
                  <option *ngFor="let d of departments" [value]="d.departmentId">{{ d.departmentName }}</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input type="text" class="form-control" [(ngModel)]="doctorForm.fullName" placeholder="Dr. Jane Smith">
            </div>
            <div class="form-group">
              <label class="form-label">Qualification *</label>
              <input type="text" class="form-control" [(ngModel)]="doctorForm.qualification" placeholder="MD, FACS (Specialty)">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Phone *</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.phone" placeholder="+1-555-010-0000">
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-control" [(ngModel)]="doctorForm.email" placeholder="doctor@hospital.org">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showDoctorModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="saveDoctor()">Save Doctor</button>
          </div>
        </div>
      </div>

      <!-- Department Modal -->
      <div class="modal-backdrop" *ngIf="showDeptModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ editingDeptId ? 'Edit Department' : 'Create Department' }}</h3>
            <button (click)="showDeptModal = false" style="background: none; border: none; font-size: 16px; cursor: pointer;">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Department Code *</label>
                <input type="text" class="form-control" [(ngModel)]="deptForm.departmentCode" placeholder="CARD-01">
              </div>
              <div class="form-group">
                <label class="form-label">Department Name *</label>
                <input type="text" class="form-control" [(ngModel)]="deptForm.departmentName" placeholder="Cardiology">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Location / Wing *</label>
              <input type="text" class="form-control" [(ngModel)]="deptForm.location" placeholder="Building A, 3rd Floor">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showDeptModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="saveDept()">Save Department</button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class DirectoryComponent implements OnInit {
  departments: Department[] = [];
  doctors: Doctor[] = [];
  filteredDoctors: Doctor[] = [];
  searchQuery = '';
  selectedDeptFilter: number | null = null;

  showDoctorModal = false;
  editingDoctorId: number | null = null;
  doctorForm: Doctor = {
    doctorCode: '',
    fullName: '',
    qualification: '',
    phone: '',
    email: '',
    departmentId: 1
  };

  showDeptModal = false;
  editingDeptId: number | null = null;
  deptForm: Department = {
    departmentCode: '',
    departmentName: '',
    location: ''
  };

  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  constructor(private api: ClinicApiService) {}

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.api.getDepartments().subscribe(d => {
      this.departments = d;
      if (d.length > 0 && !this.doctorForm.departmentId) {
        this.doctorForm.departmentId = d[0].departmentId!;
      }
    });

    this.api.getDoctors().subscribe(docs => {
      this.doctors = docs;
      this.filterDoctors();
    });
  }

  filterDoctors() {
    this.filteredDoctors = this.doctors.filter(d => {
      const matchesSearch = !this.searchQuery ||
        d.fullName.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        d.doctorCode.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesDept = !this.selectedDeptFilter || d.departmentId === this.selectedDeptFilter;
      return matchesSearch && matchesDept;
    });
  }

  getDeptName(id: number): string {
    const found = this.departments.find(d => d.departmentId === id);
    return found ? found.departmentName : 'Dept #' + id;
  }

  openDoctorModal() {
    this.editingDoctorId = null;
    this.doctorForm = {
      doctorCode: 'DOC-' + (Math.floor(100 + Math.random() * 900)),
      fullName: '',
      qualification: '',
      phone: '',
      email: '',
      departmentId: this.departments.length > 0 ? this.departments[0].departmentId! : 1
    };
    this.showDoctorModal = true;
  }

  editDoctor(doc: Doctor) {
    this.editingDoctorId = doc.doctorId!;
    this.doctorForm = { ...doc };
    this.showDoctorModal = true;
  }

  saveDoctor() {
    if (this.editingDoctorId) {
      this.api.updateDoctor(this.editingDoctorId, this.doctorForm).subscribe({
        next: () => {
          this.triggerAlert('Doctor updated successfully', 'success');
          this.showDoctorModal = false;
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Failed to update doctor', 'error')
      });
    } else {
      this.api.createDoctor(this.doctorForm).subscribe({
        next: () => {
          this.triggerAlert('Doctor registered successfully', 'success');
          this.showDoctorModal = false;
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Failed to create doctor', 'error')
      });
    }
  }

  deleteOrDeactivateDoctor(doc: Doctor) {
    if (confirm(`Deactivate doctor ${doc.fullName}? If they have appointment history, status will update to Inactive.`)) {
      this.api.deleteDoctor(doc.doctorId!).subscribe({
        next: () => {
          this.triggerAlert('Doctor record deactivated/removed according to history policy', 'success');
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Action failed', 'error')
      });
    }
  }

  openDeptModal() {
    this.editingDeptId = null;
    this.deptForm = { departmentCode: '', departmentName: '', location: '' };
    this.showDeptModal = true;
  }

  editDept(d: Department) {
    this.editingDeptId = d.departmentId!;
    this.deptForm = { ...d };
    this.showDeptModal = true;
  }

  saveDept() {
    if (this.editingDeptId) {
      this.api.updateDepartment(this.editingDeptId, this.deptForm).subscribe({
        next: () => {
          this.triggerAlert('Department updated', 'success');
          this.showDeptModal = false;
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Failed to update department', 'error')
      });
    } else {
      this.api.createDepartment(this.deptForm).subscribe({
        next: () => {
          this.triggerAlert('Department created', 'success');
          this.showDeptModal = false;
          this.refresh();
        },
        error: (err) => this.triggerAlert(err.error?.message || 'Failed to create department', 'error')
      });
    }
  }

  deleteOrDeactivateDept(d: Department) {
    if (confirm(`Deactivate or remove department ${d.departmentName}?`)) {
      this.api.deleteDepartment(d.departmentId!).subscribe({
        next: () => {
          this.triggerAlert('Department deactivated or deleted', 'success');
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
