"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface StockAlertItem {
  id: string;
  productId: number | string;
  productName: string;
  sku?: string;
  stockQuantity: number;
  threshold: number;
  occurredAt: string;
}

interface NotificationState {
  alerts: StockAlertItem[];
  addOrUpdateAlert: (item: Omit<StockAlertItem, "id" | "occurredAt"> & { occurredAt?: string }) => void;
  mergeAlerts: (items: Array<Omit<StockAlertItem, "id" | "occurredAt"> & { occurredAt?: string }>) => void;
}

function buildKey(productId: number | string, threshold: number): string {
  return `${productId}:${threshold}`;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      alerts: [],
      addOrUpdateAlert: (incoming) =>
        set((state) => {
          const id = buildKey(incoming.productId, incoming.threshold);
          const nextItem: StockAlertItem = {
            id,
            productId: incoming.productId,
            productName: incoming.productName,
            sku: incoming.sku,
            stockQuantity: incoming.stockQuantity,
            threshold: incoming.threshold,
            occurredAt: incoming.occurredAt ?? new Date().toISOString(),
          };
          const remaining = state.alerts.filter((a) => a.id !== id);
          return {
            alerts: [nextItem, ...remaining].sort((a, b) =>
              b.occurredAt.localeCompare(a.occurredAt)
            ),
          };
        }),
      mergeAlerts: (incomingList) =>
        set((state) => {
          if (!incomingList || incomingList.length === 0) return state;
          const map = new Map<string, StockAlertItem>();
          for (const existing of state.alerts) {
            map.set(existing.id, existing);
          }
          for (const item of incomingList) {
            const id = buildKey(item.productId, item.threshold);
            const prev = map.get(id);
            map.set(id, {
              id,
              productId: item.productId,
              productName: item.productName,
              sku: item.sku,
              stockQuantity: item.stockQuantity,
              threshold: item.threshold,
              occurredAt: item.occurredAt ?? prev?.occurredAt ?? new Date().toISOString(),
            });
          }
          return {
            alerts: Array.from(map.values()).sort((a, b) =>
              b.occurredAt.localeCompare(a.occurredAt)
            ),
          };
        }),
    }),
    { name: "pos-stock-notifications" },
  ),
);
