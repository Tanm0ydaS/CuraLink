export default function AppointmentSuccess({
  searchParams,
}: {
  searchParams?: { id?: string };
}) {
  const id = searchParams?.id;
  return (
    <div className='max-w-3xl mx-auto p-6'>
      <h1 className='text-2xl font-semibold'>Appointment booked</h1>
      <p className='mt-2'>Your appointment was successfully booked.</p>
      {id && (
        <div className='mt-4 p-3 bg-gray-50 rounded'>
          <strong>Appointment ID:</strong> {id}
        </div>
      )}
    </div>
  );
}
