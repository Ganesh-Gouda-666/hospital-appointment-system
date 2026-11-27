export interface Department {
  departmentId?: number;
  departmentName: string;
  departmentCode: string;
  location: string;
  active?: boolean;
}

export interface Doctor {
  doctorId?: number;
  doctorCode: string;
  fullName: string;
  qualification: string;
  phone: string;
  email: string;
  departmentId: number;
  department?: Department;
  active?: boolean;
}

export interface Patient {
  patientId?: number;
  patientCode: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  active?: boolean;
}

export interface AvailabilitySlot {
  slotId?: number;
  doctorId: number;
  doctor?: Doctor;
  slotDate: string;
  startTime: string;
  endTime: string;
  slotStatus: 'AVAILABLE' | 'BOOKED' | 'CANCELLED' | string;
}

export interface Appointment {
  appointmentId?: number;
  appointmentNumber?: string;
  patientId: number;
  patient?: Patient;
  doctorId: number;
  doctor?: Doctor;
  slotId: number;
  slot?: AvailabilitySlot;
  appointmentDate: string;
  reasonForVisit: string;
  status: 'CONFIRMED' | 'RESCHEDULED' | 'CANCELLED' | 'COMPLETED' | string;
}

export interface DashboardStats {
  queryDate: string;
  totalDoctors: number;
  totalPatients: number;
  totalDepartments: number;
  totalSlotsToday: number;
  bookedSlotsToday: number;
  availableSlotsToday: number;
  confirmedAppointmentsToday: number;
  cancelledAppointmentsToday: number;
  slotUtilizationPercentage: number;
}
