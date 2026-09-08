import Link from "next/link";
import { DriverFinanceBoard } from "@/components/driver-finance-board";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { requireDriverUser } from "@/lib/auth-server";
import {
  parseListQuery,
  toApiListParams,
  toPaginationSearchParams,
} from "@/lib/list-query";
import {
  parseDriverFinanceStatus,
  type DriverFinancePage,
} from "@/lib/portal-types";
import { serverApi } from "@/lib/server-api";

type Props = {
  searchParams: Promise<{
    page?: string;
    status?: string;
  }>;
};

export default async function DriverFinanceRoute({ searchParams }: Props) {
  await requireDriverUser();
  const rawParams = await searchParams;
  const listQuery = parseListQuery(rawParams);
  const status = parseDriverFinanceStatus(rawParams.status);
  const paginationParams = {
    ...toPaginationSearchParams(listQuery),
    status,
  };

  const data = await serverApi<DriverFinancePage>("/driver/finance", {
    searchParams: {
      ...toApiListParams(listQuery),
      status,
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financeiro"
        description="Controle o que já caiu na conta e o que ainda está a receber. Informe Pix, conta corrente ou crédito."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href="/driver/finance?status=pending"
          className={
            status === "pending" ? "btn-primary btn-inline" : "btn-ghost btn-inline"
          }
        >
          A receber
        </Link>
        <Link
          href="/driver/finance?status=received"
          className={
            status === "received" ? "btn-primary btn-inline" : "btn-ghost btn-inline"
          }
        >
          Recebido
        </Link>
      </div>

      <DriverFinanceBoard data={data} />

      {data.meta.totalItems > 0 ? (
        <Pagination
          meta={data.meta}
          pathname="/driver/finance"
          searchParams={paginationParams}
        />
      ) : null}
    </div>
  );
}
