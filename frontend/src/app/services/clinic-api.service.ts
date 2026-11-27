import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Department, Doctor, Patient, AvailabilitySlot, Appointment, DashboardStats } from '../models/clinic.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClinicApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // --- Dashboard ---
  getDashboardStats(date?: string): Observable<DashboardStats> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http.get<DashboardStats>(`${this.baseUrl}/appointments/dashboard/stats`, { params });
  }

  // --- Departments ---
  getDepartments(activeOnly = false): Observable<Department[]> {
    const params = new HttpParams().set('activeOnly', activeOnly.toString());
    return this.http.get<Department[]>(`${this.baseUrl}/departments`, { params });
  }

  getDepartmentById(id: number): Observable<Department> {
    return this.http.get<Department>(`${this.baseUrl}/departments/${id}`);
  }

  createDepartment(dept: Department): Observable<Department> {
    return this.http.post<Department>(`${this.baseUrl}/departments`, dept);
  }

  updateDepartment(id: number, dept: Department): Observable<Department> {
    return this.http.put<Department>(`${this.baseUrl}/departments/${id}`, dept);
  }

  deleteDepartment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/departments/${id}`);
  }

  // --- Doctors ---
  getDoctors(activeOnly = false, departmentId?: number, search?: string): Observable<Doctor[]> {
    let params = new HttpParams().set('activeOnly', activeOnly.toString());
    if (departmentId) params = params.set('departmentId', departmentId.toString());
    if (search) params = params.set('search', search);
    return this.http.get<Doctor[]>(`${this.baseUrl}/doctors`, { params });
  }

  getDoctorById(id: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.baseUrl}/doctors/${id}`);
  }

  createDoctor(doctor: Doctor): Observable<Doctor> {
    return this.http.post<Doctor>(`${this.baseUrl}/doctors`, doctor);
  }

  updateDoctor(id: number, doctor: Doctor): Observable<Doctor> {
    return this.http.put<Doctor>(`${this.baseUrl}/doctors/${id}`, doctor);
  }

  deleteDoctor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/doctors/${id}`);
  }

  // --- Patients ---
  getPatients(activeOnly = false, search?: string): Observable<Patient[]> {
    let params = new HttpParams().set('activeOnly', activeOnly.toString());
    if (search) params = params.set('search', search);
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params });
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`);
  }

  createPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, patient);
  }

  updatePatient(id: number, patient: Patient): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, patient);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/patients/${id}`);
  }

  // --- Availability Slots ---
  getSlots(doctorId?: number, date?: string, status?: string): Observable<AvailabilitySlot[]> {
    let params = new HttpParams();
    if (doctorId) params = params.set('doctorId', doctorId.toString());
    if (date) params = params.set('date', date);
    if (status) params = params.set('status', status);
    return this.http.get<AvailabilitySlot[]>(`${this.baseUrl}/availability-slots`, { params });
  }

  createSlot(slot: AvailabilitySlot): Observable<AvailabilitySlot> {
    return this.http.post<AvailabilitySlot>(`${this.baseUrl}/availability-slots`, slot);
  }

  updateSlot(id: number, slot: AvailabilitySlot): Observable<AvailabilitySlot> {
    return this.http.put<AvailabilitySlot>(`${this.baseUrl}/availability-slots/${id}`, slot);
  }

  deleteSlot(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/availability-slots/${id}`);
  }

  // --- Appointments ---
  getAppointments(date?: string, doctorId?: number, patientId?: number): Observable<Appointment[]> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    if (doctorId) params = params.set('doctorId', doctorId.toString());
    if (patientId) params = params.set('patientId', patientId.toString());
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments`, { params });
  }

  getAppointmentById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.baseUrl}/appointments/${id}`);
  }

  bookAppointment(appointment: Appointment): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, appointment);
  }

  updateAppointment(id: number, appointment: Partial<Appointment>): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.baseUrl}/appointments/${id}`, appointment);
  }

  rescheduleAppointment(id: number, newSlotId: number, reason?: string): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments/${id}/reschedule`, { newSlotId, reason });
  }

  cancelAppointment(id: number): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments/${id}/cancel`, {});
  }

  deleteAppointment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/appointments/${id}`);
  }
}
