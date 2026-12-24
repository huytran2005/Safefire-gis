import InspectorLayout from "@/layouts/inspector/InspectorLayout";

export default function InspectorRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <InspectorLayout>{children}</InspectorLayout>;
}
