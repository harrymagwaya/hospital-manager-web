export const patientProfile = {
  firstName: 'Amina',
  lastName: 'Nabirye',
  patientId: 'HPA-20481',
  age: 32,
  sex: 'Female',
  bloodGroup: 'O+',
  phoneNumber: '+256 700 123 456',
  email: 'amina.nabirye@hospusalert.app',
  emergencyContact: 'Joseph Kato',
  emergencyPhone: '+256 771 555 210',
  insuranceProvider: 'National Health Shield',
  insuranceNumber: 'NHS-442-188',
  allergies: 'Penicillin',
  chronicNotes: 'Mild asthma under control'
};

export const patientAlerts = [
  { id: 1, title: 'Medication reminder', detail: 'Take evening antibiotic dose at 8:00 PM', status: 'high' },
  { id: 2, title: 'Lab update', detail: 'CBC results are ready for doctor review', status: 'medium' },
  { id: 3, title: 'Hydration goal', detail: 'You are 1.2L away from today’s target', status: 'low' }
];

export const patientAppointments = [
  { id: 1, name: 'Cardiology follow-up', time: 'Today, 2:30 PM', unit: 'Heart Clinic', doctor: 'Dr. Ssenoga' },
  { id: 2, name: 'Physiotherapy session', time: 'Jun 07, 10:00 AM', unit: 'Rehab Wing', doctor: 'Dr. Lydia' }
];

export const patientVitals = [
  { label: 'Heart Rate', value: '74 bpm' },
  { label: 'Temperature', value: '36.7 C' },
  { label: 'Blood Pressure', value: '118/76' },
  { label: 'Oxygen', value: '98%' }
];

export const patientBilling = [
  { id: 'INV-1001', item: 'Consultation', amount: 85000, status: 'Paid', date: 'Jun 02, 2026' },
  { id: 'INV-1002', item: 'Lab Panel', amount: 145000, status: 'Pending', date: 'Jun 04, 2026' },
  { id: 'INV-1003', item: 'Pharmacy', amount: 62000, status: 'Paid', date: 'Jun 04, 2026' }
];

export const patientRoom = {
  ward: 'Observation Ward',
  room: 'Room 12B',
  bed: 'Bed 3',
  attendingDoctor: 'Dr. Ssenoga',
  nurseStation: 'North Wing Desk',
  admissionDate: 'Jun 03, 2026',
  carePlan: 'Daily vitals monitoring, antibiotics, respiratory review'
};
