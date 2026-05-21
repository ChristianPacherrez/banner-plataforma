"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { BannerTable } from "@/components/banners/BannerTable";
import { Pagination } from "@/components/banners/Pagination";
import { useBannerStore } from "@/store/bannerStore";
import { PaginatedResponse } from "@/types";
import { Banner } from "@/types";
import { MAX_ACTIVE_BANNERS } from "@/lib/utils";

export default function BannersClient() {
  const { setBanners, banners, page, pageSize, total, totalPages, setPage, setPageSize, isLoading, setLoading } =
    useBannerStore();
  const [error, setError] = useState<string | null>(null);

  const fetchBanners = useCallback(async (p = page, ps = pageSize) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/banners?page=${p}&pageSize=${ps}`);
      if (!res.ok) throw new Error("Error al cargar los banners");
      const data: PaginatedResponse<Banner> = await res.json();
      setBanners(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, setBanners, setLoading]);

  useEffect(() => {
    fetchBanners(page, pageSize);
  }, [page, pageSize]); // eslint-disable-line

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchBanners(newPage, pageSize);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
    fetchBanners(1, newSize);
  };

  const activeCount = banners.filter((b) => b.isActive).length;

  return (
    <AppLayout>
      <div className="px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-7">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Banners Plataforma</h1>
            <p className="mt-1.5 text-sm text-gray-500">
              Gestiona los banners que se muestran en plataforma. Máximo {MAX_ACTIVE_BANNERS} banners activos.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeCount > 0 && (
              <span className="text-sm text-gray-500 font-medium">
                {activeCount}/{MAX_ACTIVE_BANNERS} activos
              </span>
            )}
            <Link
              href="/banners/new"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" />
              Crear banner
            </Link>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {error}{" "}
            <button onClick={() => fetchBanners()} className="underline font-medium">
              Reintentar
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && banners.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3.5 border-b border-gray-100 last:border-0">
                <div className="h-4 w-4 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 flex-1 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                <div className="h-5 w-9 bg-gray-100 rounded-full animate-pulse" />
                <div className="h-4 w-16 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <BannerTable onRefresh={() => fetchBanners(page, pageSize)} />
            <div className="mt-3">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
