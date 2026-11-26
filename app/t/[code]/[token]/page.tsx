import { MonitorDashboard } from "@/components/MonitorDashboard";

export default async function MonitorPage({
  params,
}: {
  params: Promise<{ code: string; token: string }>;
}) {
  const { code, token } = await params;
  return <MonitorDashboard code={code} token={token} />;
}
