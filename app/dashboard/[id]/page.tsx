import NavBar from "@/components/NavBar";

export default async function DoctorDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/doctors/${id}`, { cache: "no-store" });
  const data = await res.json();
  if (!data.ok) {
    return (
      <>
        <NavBar />
        <div className="p-6">Doctor not found</div>
      </>
    );
  }
  const doctor = data.doctor;
  const upcoming = data.upcoming || [];

  return (
    <>
      <NavBar />
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl">{doctor.name}</h1>
        <p className="mt-2">{doctor.profile?.bio}</p>
        <p className="mt-2 text-sm">Specialties: {doctor.profile?.specialties?.join(", ")}</p>

        <section className="mt-6">
          <h2 className="text-lg font-medium">Book an appointment</h2>
          <BookingForm doctorId={id} upcoming={upcoming} />
        </section>
      </div>
    </>
  );
}

// lightweight client booking form
function BookingForm({ doctorId, upcoming }: { doctorId: string; upcoming: any[] }) {
  return (
    <div className="mt-4">
      <form id="book-form" onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget as HTMLFormElement;
        const start = (form.elements.namedItem("start") as HTMLInputElement).value;
        const end = (form.elements.namedItem("end") as HTMLInputElement).value;
        const reason = (form.elements.namedItem("reason") as HTMLInputElement).value;

        const res = await fetch("/api/appointments/book", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ doctorId, start, end, reason }),
        });

        const data = await res.json();
        if (!data.ok) {
          alert("Booking failed: " + (data.error || "unknown"));
          return;
        }
        // redirect to appointments page
        window.location.href = "/appointments";
      }}>
        <div className="mb-2">
          <label className="block text-sm">Start (ISO datetime)</label>
          <input name="start" type="datetime-local" required className="p-2 border rounded w-full" />
        </div>
        <div className="mb-2">
          <label className="block text-sm">End (ISO datetime)</label>
          <input name="end" type="datetime-local" required className="p-2 border rounded w-full" />
        </div>
        <div className="mb-2">
          <label className="block text-sm">Reason</label>
          <input name="reason" className="p-2 border rounded w-full" />
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded">Request appointment</button>
      </form>
      <div className="mt-4 text-sm">
        <h4 className="font-medium">Upcoming appointments for this doctor</h4>
        <ul>
          {upcoming.map((a: any) => (
            <li key={a._id}>{new Date(a.start).toLocaleString()} - {new Date(a.end).toLocaleString()}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
