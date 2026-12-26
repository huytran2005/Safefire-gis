import LeaderLayout from "@/layouts/leader/LeaderLayout";

export default function LeaderRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LeaderLayout>{children}</LeaderLayout>;
}
