
import { Suspense } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";

async function AuthenticatedDashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/account/login");
  }

  return (
    <div className="min-h-screen bg-[#101820]">
      <Sidebar />

      <div className="min-h-screen bg-[#101820] lg:pl-[260px]">
        <Header initialUserName={session.user.name || "My Account"} />

        <main className="min-h-[calc(100vh-80px)] bg-[#101820] p-5 sm:p-8 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#101820]">
          <div className="text-sm font-medium text-[#45D6A5]">
            Loading your dashboard...
          </div>
        </div>
      }
    >
      <AuthenticatedDashboard>
        {children}
      </AuthenticatedDashboard>
    </Suspense>
  );
}
