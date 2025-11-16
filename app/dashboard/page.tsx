import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import NavBar from "@/components/NavBar";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions as any);

  if (!session) {
    // redirect to sign-in if not authenticated
    redirect("/auth/signin");
  }

  return (
    <>
      <NavBar />
      <div className='max-w-3xl mx-auto p-6'>
        <h1 className='text-2xl mb-2'>Dashboard</h1>
        <p>Welcome, {session.user?.name || session.user?.email}.</p>

        <section className='mt-6'>
          <h2 className='text-lg font-medium'>Quick links</h2>
          <ul className='list-disc ml-6 mt-2'>
            <li>Your appointments (coming soon)</li>
            <li>Messages with doctor (coming soon)</li>
            <li>AI Insights (doctor users only)</li>
          </ul>
        </section>
      </div>
    </>
  );
}
