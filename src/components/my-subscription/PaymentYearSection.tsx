"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { PaymentOrder, PaymentYear } from "@/types/subscription";
import { getPlatformLabel, splitDateTime } from "@/lib/subscriptionDisplay";
import StatusChip from "./StatusChip";

/** Renewals add up quickly, so the rest is behind "Show all". */
const INITIAL_ORDER_COUNT = 10;

const HEAD_CELL =
  "border-t border-[#E3E9E5] px-[18px] py-2.5 text-[13px] font-semibold text-[#55695D]";
const CELL = "border-t border-[#E9EEEB] px-[18px] py-[13px]";

/** The orders have no id, and two can share a date. */
function getOrderKey(order: PaymentOrder, index: number): string {
  return `${order.purchase_date}-${index}`;
}

function getPrice(order: PaymentOrder): string {
  return order.is_free ? "Free" : order.price;
}

/** One year of payments, collapsible: a table from `md` up, a list below. */
export default function PaymentYearSection({
  group,
  defaultOpen,
}: {
  group: PaymentYear;
  defaultOpen: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showAll, setShowAll] = useState(false);
  const contentId = useId();

  const { year, payment_count: count } = group;
  const orders = showAll
    ? group.orders
    : group.orders.slice(0, INITIAL_ORDER_COUNT);

  return (
    <section className="overflow-hidden rounded-[18px] border-[1.5px] border-[#E3E9E5]">
      <h3>
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex min-h-[58px] w-full cursor-pointer items-center gap-3 bg-fs-app-mint px-[18px] text-left focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none focus-visible:ring-inset"
        >
          <span className="text-[17px] font-extrabold">{year}</span>
          <span className="ml-auto text-[14px] font-semibold text-[#00602B]">
            {count} {count === 1 ? "payment" : "payments"}
          </span>
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={`shrink-0 text-[#007A37] transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      <div id={contentId} hidden={!isOpen}>
        <OrdersTable orders={orders} year={year} />
        <OrdersList orders={orders} />
        {group.orders.length > INITIAL_ORDER_COUNT && (
          <button
            type="button"
            onClick={() => setShowAll((all) => !all)}
            className="min-h-[52px] w-full cursor-pointer border-t border-[#E3E9E5] text-[14.5px] font-bold text-[#007A37] transition hover:bg-[#F5FAF7] focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none focus-visible:ring-inset"
          >
            {showAll
              ? "Show fewer payments"
              : `Show all ${group.orders.length} payments`}
          </button>
        )}
      </div>
    </section>
  );
}

function OrdersTable({ orders, year }: { orders: PaymentOrder[]; year: number }) {
  return (
    <table className="hidden w-full table-fixed text-left tabular-nums md:table">
      <caption className="sr-only">Payments in {year}</caption>
      <thead>
        <tr>
          <th scope="col" className={`w-[25%] ${HEAD_CELL}`}>
            Plan
          </th>
          <th scope="col" className={`w-[26%] ${HEAD_CELL}`}>
            Payment
          </th>
          <th scope="col" className={`w-[21%] ${HEAD_CELL}`}>
            Expires at
          </th>
          <th scope="col" className={`w-[14%] ${HEAD_CELL}`}>
            Status
          </th>
          <th scope="col" className={`w-[14%] text-right ${HEAD_CELL}`}>
            Price
          </th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order, index) => {
          const paid = splitDateTime(order.purchase_date);
          const expires = splitDateTime(order.expiry_date ?? "—");
          return (
            <tr key={getOrderKey(order, index)}>
              <th scope="row" className={CELL}>
                <TwoLines
                  main={order.plan_title}
                  sub={getPlatformLabel(order.platform)}
                />
              </th>
              <td className={CELL}>
                <TwoLines
                  main={paid.date}
                  // "Renewed On" -> "Renewed at 01:22 PM"
                  sub={
                    paid.time
                      ? `${order.status_text.replace(/ on$/i, "")} at ${paid.time}`
                      : order.status_text
                  }
                />
              </td>
              <td className={CELL}>
                <TwoLines main={expires.date} sub={expires.time} />
              </td>
              <td className={CELL}>
                <StatusChip status={order.status} />
              </td>
              <td className={`text-right text-[15.5px] font-extrabold ${CELL}`}>
                {getPrice(order)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function TwoLines({ main, sub }: { main: string; sub: string }) {
  return (
    <>
      <span className="block text-[14.5px] leading-5 font-semibold">{main}</span>
      <span className="block text-[13px] leading-[18px] font-medium text-[#55695D]">
        {sub}
      </span>
    </>
  );
}

function OrdersList({ orders }: { orders: PaymentOrder[] }) {
  return (
    <ul className="tabular-nums md:hidden">
      {orders.map((order, index) => (
        <li
          key={getOrderKey(order, index)}
          className="border-t border-[#E9EEEB] px-4 py-[15px]"
        >
          <p className="flex justify-between gap-3 text-[15.5px] leading-[22px] font-extrabold">
            <span>{order.plan_title}</span>
            <span>{getPrice(order)}</span>
          </p>
          <p className="mt-1 text-[13px] leading-5 font-medium text-[#4B5A51]">
            {order.status_text}: {order.purchase_date}
          </p>
          {order.expiry_date && (
            <p className="text-[13px] leading-5 font-medium text-[#4B5A51]">
              Expires at: {order.expiry_date}
            </p>
          )}
          <p className="mt-2 flex items-center gap-2.5 text-[13px] font-medium text-[#55695D]">
            <StatusChip status={order.status} />
            {getPlatformLabel(order.platform)}
          </p>
        </li>
      ))}
    </ul>
  );
}
