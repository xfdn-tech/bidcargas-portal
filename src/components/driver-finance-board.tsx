"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PortalLoadStatusBadge } from "@/components/portal-load-status-badge";
import { Alert, CurrencyField } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { api, getApiErrorMessage } from "@/lib/api";
import type {
  DriverFinanceItem,
  DriverFinancePage,
  DriverReceiptMethod,
} from "@/lib/portal-types";
import {
  DRIVER_RECEIPT_METHODS,
  formatDateTime,
  formatMoneyFromCents,
  receiptMethodLabel,
} from "@/lib/portal-types";

type Props = {
  data: DriverFinancePage;
};

export function DriverFinanceBoard({ data }: Props) {
  const router = useRouter();
  const [receiving, setReceiving] = useState<DriverFinanceItem | null>(null);
  const [undoing, setUndoing] = useState<DriverFinanceItem | null>(null);
  const [method, setMethod] = useState<DriverReceiptMethod>("pix");
  const [amountCents, setAmountCents] = useState<number | undefined>();
  const [receivedAt, setReceivedAt] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function freightCents(item: DriverFinanceItem) {
    return item.freightAmountCents ?? item.amountCents;
  }

  function openReceive(item: DriverFinanceItem) {
    setReceiving(item);
    setMethod("pix");
    setAmountCents(freightCents(item));
    setReceivedAt(new Date().toISOString().slice(0, 10));
    setNotes("");
    setError(null);
  }

  async function submitReceive(event: FormEvent) {
    event.preventDefault();
    if (!receiving) return;
    if (!amountCents || amountCents < 1) {
      setError("Informe o valor que você recebeu.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api("/driver/finance/receipts", {
        method: "POST",
        json: {
          bidId: receiving.bidId,
          method,
          amountCents,
          receivedAt: receivedAt
            ? new Date(`${receivedAt}T12:00:00`).toISOString()
            : undefined,
          notes: notes.trim() || undefined,
        },
      });
      setReceiving(null);
      router.refresh();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Não foi possível registrar o recebimento.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  async function confirmUndo() {
    if (!undoing) return;
    setLoading(true);
    try {
      await api(`/driver/finance/receipts/${undoing.id}`, { method: "DELETE" });
      setUndoing(null);
      router.refresh();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Não foi possível desfazer o recebimento.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="stat-card">
          <p className="text-xs uppercase tracking-wide text-muted">Recebido</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatMoneyFromCents(data.summary.earnedCents)}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs uppercase tracking-wide text-muted">A receber</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatMoneyFromCents(data.summary.pendingReceivableCents)}
          </p>
        </div>
      </section>

      {data.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="text-lg font-semibold">
            {data.status === "received"
              ? "Nenhum valor recebido ainda"
              : "Nada a receber agora"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {data.status === "received"
              ? "Quando você informar que recebeu um frete, ele aparece aqui com a forma de pagamento."
              : "Fretes ganhos e ainda sem pagamento entram nesta lista."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Carga</th>
                <th className="px-4 py-3 font-medium">Situação</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">
                  {data.status === "received" ? "Recebido por" : "Ação"}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="text-muted">
                      {item.origin} → {item.destination}
                    </p>
                    {item.accountName ? (
                      <p className="text-xs text-muted">{item.accountName}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <PortalLoadStatusBadge status={item.loadStatus} />
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    <p>{formatMoneyFromCents(item.amountCents)}</p>
                    {item.received &&
                    item.freightAmountCents != null &&
                    item.freightAmountCents !== item.amountCents ? (
                      <p className="text-xs font-normal text-muted">
                        Frete {formatMoneyFromCents(item.freightAmountCents)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    {item.received ? (
                      <div className="space-y-2">
                        <p>
                          {receiptMethodLabel(item.method)}
                          {item.receivedAt
                            ? ` · ${formatDateTime(item.receivedAt)}`
                            : ""}
                        </p>
                        <Button
                          variant="secondary"
                          onClick={() => setUndoing(item)}
                        >
                          Desfazer
                        </Button>
                      </div>
                    ) : (
                      <Button onClick={() => openReceive(item)}>
                        Informar recebimento
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(receiving)}
        onClose={() => setReceiving(null)}
        title="Informar recebimento"
        description={
          receiving
            ? `${receiving.title} · frete ${formatMoneyFromCents(freightCents(receiving))}`
            : undefined
        }
      >
        <form className="space-y-4" onSubmit={submitReceive}>
          <div className="space-y-2">
            <CurrencyField
              label="Valor recebido"
              required
              valueCents={amountCents}
              onValueCentsChange={setAmountCents}
              hint="Pode ser o total do frete ou outro valor que você queira informar."
            />
            {receiving ? (
              <button
                type="button"
                className="text-sm font-medium text-brand"
                onClick={() => setAmountCents(freightCents(receiving))}
              >
                Usar valor do frete
              </button>
            ) : null}
          </div>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Como você recebeu</span>
            <select
              className="input-field w-full"
              value={method}
              onChange={(event) =>
                setMethod(event.target.value as DriverReceiptMethod)
              }
            >
              {DRIVER_RECEIPT_METHODS.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Data</span>
            <input
              type="date"
              className="input-field w-full"
              value={receivedAt}
              onChange={(event) => setReceivedAt(event.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Observação (opcional)</span>
            <textarea
              className="input-field w-full"
              maxLength={500}
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>
          {error ? <Alert tone="error">{error}</Alert> : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReceiving(null)}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Confirmar recebimento
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(undoing)}
        title="Desfazer recebimento"
        description="Este valor volta para a lista a receber. Deseja continuar?"
        confirmLabel="Desfazer"
        loading={loading}
        onCancel={() => setUndoing(null)}
        onConfirm={() => void confirmUndo()}
      />
    </div>
  );
}
