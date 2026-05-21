"use client";

import { create } from "zustand";
import { Banner, PaginatedResponse } from "@/types";

interface BannerState {
  banners: Banner[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  setBanners: (response: PaginatedResponse<Banner>) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Optimistic updates
  optimisticToggle: (id: string, isActive: boolean) => void;
  optimisticReorder: (orderedIds: string[]) => void;
  optimisticDelete: (id: string) => void;
  optimisticUpdate: (id: string, data: Partial<Banner>) => void;
  addBanner: (banner: Banner) => void;
}

export const useBannerStore = create<BannerState>((set, get) => ({
  banners: [],
  total: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0,
  isLoading: false,
  error: null,

  setBanners: (response) =>
    set({
      banners: response.data,
      total: response.total,
      page: response.page,
      pageSize: response.pageSize,
      totalPages: response.totalPages,
    }),

  setPage: (page) => set({ page }),
  setPageSize: (pageSize) => set({ pageSize }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  optimisticToggle: (id, isActive) =>
    set((state) => {
      if (!isActive) {
        // DEACTIVATING: mirror the API's "insert at beginning of inactive" logic.
        // Find the minimum order among existing inactive banners, shift them all
        // up by 1, and assign that minimum to the newly deactivated banner.
        const inactiveOrders = state.banners
          .filter((b) => !b.isActive && b.id !== id)
          .map((b) => b.order);
        const minOrder =
          inactiveOrders.length > 0 ? Math.min(...inactiveOrders) : 0;

        const result = state.banners.map((b) => {
          if (b.id === id) return { ...b, isActive: false, order: minOrder };
          // Shift every other inactive banner +1 (same as API's updateMany)
          if (!b.isActive) return { ...b, order: b.order + 1 };
          return b;
        });

        result.sort((a, b) => {
          if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
          return a.order - b.order;
        });
        return { banners: result };
      }

      // ACTIVATING: just flip the flag and re-sort — server assigns final order
      const updated = state.banners.map((b) =>
        b.id === id ? { ...b, isActive: true } : b
      );
      updated.sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
        return a.order - b.order;
      });
      return { banners: updated };
    }),

  optimisticReorder: (orderedIds) =>
    set((state) => {
      const bannerMap = new Map(state.banners.map((b) => [b.id, b]));
      const reordered = orderedIds
        .map((id) => bannerMap.get(id))
        .filter((b): b is Banner => !!b)
        .map((b, index) => ({ ...b, order: index }));

      const inactive = state.banners.filter((b) => !b.isActive);
      return { banners: [...reordered, ...inactive] };
    }),

  optimisticDelete: (id) =>
    set((state) => ({
      banners: state.banners.filter((b) => b.id !== id),
      total: Math.max(0, state.total - 1),
    })),

  optimisticUpdate: (id, data) =>
    set((state) => ({
      banners: state.banners.map((b) => (b.id === id ? { ...b, ...data } : b)),
    })),

  addBanner: (banner) =>
    set((state) => ({
      banners: [...state.banners, banner],
      total: state.total + 1,
    })),
}));
