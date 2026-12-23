import OnboardHeader from "@/components/layout/OnboardHeader";
import { Toaster } from "@/components/ui/sonner";
import { AuthPendingProvider } from "@/contexts/AuthPendingContext";
import Image from "next/image";

// Route-group layout for the onboarding/auth screens. It must NOT render its
// own <html>/<body> — those belong solely to the root app/layout.tsx. The
// body-level styling lives on the wrapping <div> instead.
export default function OnboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative h-screen overflow-hidden">
      <Image
        src="/onboard-cover.png"
        alt="cover background"
        fill
        className="absolute inset-0 object-cover"
        priority
        quality={100}
      />

      <div className="absolute inset-0 bg-gradient-to-l h-screen from-darkpurple-grad to-purple-grad z-0"></div>

      <AuthPendingProvider>
        <div className="relative z-10">
          <OnboardHeader />
          <main className="flex items-center h-screen md:justify-end justify-center w-full -mt-[55px] md:pr-[280px] pr-[20px] md:pl-[0px] pl-[20px]">
            {children}
          </main>
        </div>
      </AuthPendingProvider>
      <Toaster />
    </div>
  );
}
