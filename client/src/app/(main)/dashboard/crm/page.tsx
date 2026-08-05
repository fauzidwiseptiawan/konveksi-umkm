"use client";

import * as React from "react";

import { useCustomers } from "@/hooks/queries/use-customer-queries";
import { useOrders } from "@/hooks/queries/use-order-queries";
import { KpiCards } from "./_components/kpi-cards";
import { OpportunitiesSection } from "./_components/opportunities-section";
import { PipelineActivity } from "./_components/pipeline-activity";
import { TaskReminders } from "./_components/task-reminders";

export default function Page() {
  const { data: customerRes } = useCustomers({ limit: 100 });
  const { data: orders = [] } = useOrders({ limit: 100 });

  const customers = React.useMemo(() => {
    if (!customerRes) return [];
    if (Array.isArray(customerRes)) return customerRes;
    if (Array.isArray((customerRes as any).data)) return (customerRes as any).data;
    return [];
  }, [customerRes]);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <KpiCards customers={customers} orders={orders} />
      <PipelineActivity orders={orders} />
      <TaskReminders orders={orders} />
      <OpportunitiesSection />
    </div>
  );
}
