
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();

  // Login nahi hai toh login page par bhejo
  if (!session?.user) {
    redirect("/account/login");
  }

  return (
    <main className="min-h-screen bg-[#F8F7FC] p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-[#29243A]">
          Welcome, {session.user.name}!
        </h1>

        <p className="mt-2 text-[#777386]">
          Welcome to your personal SpendWise AI Dashboard.
        </p>
      </div>
    </main>
  );
}
