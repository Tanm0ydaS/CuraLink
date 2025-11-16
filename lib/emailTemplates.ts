export function appointmentConfirmationPatient({
  patientName,
  doctorName,
  datetime,
  appointmentId,
  clinicName = "CuraLink",
}: any) {
  const subject = `Appointment confirmed with ${doctorName} — ${clinicName}`;
  const html = `<div style="font-family: Arial, sans-serif;"><h2>Appointment Confirmed</h2><p>Hi ${patientName},</p><p>Your appointment with <strong>${doctorName}</strong> is confirmed for <strong>${datetime}</strong>.</p><p>Appointment ID: <code>${appointmentId}</code></p></div>`;
  const text = `Appointment confirmed with ${doctorName}. Date/time: ${datetime}. Appointment ID: ${appointmentId}`;
  return { subject, html, text };
}
export function appointmentNotificationDoctor({
  doctorName,
  patientName,
  datetime,
  appointmentId,
  patientEmail,
  clinicName = "CuraLink",
}: any) {
  const subject = `New appointment: ${patientName} — ${datetime}`;
  const html = `<div><h2>New appointment</h2><p>${patientName} booked ${datetime}. Appointment ID: ${appointmentId}. Patient email: ${patientEmail}</p></div>`;
  const text = `New appointment: ${patientName} at ${datetime}. Appointment ID: ${appointmentId}.`;
  return { subject, html, text };
}
