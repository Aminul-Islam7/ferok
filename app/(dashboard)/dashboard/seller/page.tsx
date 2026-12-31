"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Eye, ListChecks, Package, PlusCircle, Star, Truck, Wallet } from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { StatCard } from "@/components/dashboard/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorPanel } from "@/components/shared/error-panel"
import { ChartSkeleton, DashboardStatsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatDate, formatShortId } from "@/lib/format"
import type { SellerDashboardData } from "@/lib/types"

export default function SellerDashboardOverview() {
  const [data, setData] = useState<SellerDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const res = await apiRequest<SellerDashboardData>("/api/dashboard/seller", { token })
      setData(res)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load seller overview.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const res = await apiRequest<SellerDashboardData>("/api/dashboard/seller", { token })
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load seller overview.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Seller Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor listings, incoming orders, pending shipments, and revenue trends.
          </p>
        </div>
        <Button
          size="sm"
          className="rounded-full px-5"
          render={<Link href="/dashboard/seller/listings/create" />}
          nativeButton={false}
        >
          <PlusCircle data-icon="inline-start" aria-hidden="true" />
          New Listing
        </Button>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}

      {loading ? (
        <>
          <DashboardStatsSkeleton count={4} />
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Sales Revenue"
              value={formatBDT(data.stats.totalRevenue)}
              hint={`${data.stats.totalOrders} total orders`}
              icon={Wallet}
            />
            <StatCard
              label="Total Listings"
              value={data.stats.totalListings}
              hint={`${data.stats.activeListings} active · ${data.stats.pendingListings} pending · ${data.stats.soldListings} sold`}
              icon={ListChecks}
            />
            <StatCard
              label="Pending Shipments"
              value={data.stats.pendingShipments}
              hint="Paid orders waiting to ship"
              icon={Truck}
            />
            <StatCard
              label="Total Views & Rating"
              value={`${data.stats.totalViews.toLocaleString("en-US")}`}
              hint={
                data.stats.reviewCount
                  ? `${data.stats.avgRating} ★ from ${data.stats.reviewCount} reviews`
                  : "No reviews yet"
              }
              icon={data.stats.reviewCount ? Star : Eye}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Monthly Revenue */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">Monthly Revenue</h2>
              {data.monthlyRevenue.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Revenue trend appears after your first paid order.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                      <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--chart-1)"
                        fill="var(--chart-1)"
                        fillOpacity={0.18}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* Listing Status Distribution */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">
                Listing Status Distribution
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.listingStatusChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="status" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Recent Sales */}
          <section className="rounded-2xl bg-card p-6 shadow-ambient">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Recent Orders Received</h2>
              <Link
                href="/dashboard/seller/sales"
                className="text-xs font-medium text-primary hover:underline"
              >
                Manage sales
              </Link>
            </div>
            {data.recentOrders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders received yet"
                description="Once buyers purchase your approved listings, orders appear here."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {data.recentOrders.map((o) => (
                  <Link
                    key={o._id}
                    href={`/dashboard/seller/sales/${o._id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-subtle/70 p-3.5 hover:bg-surface-subtle"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{o.listingTitle}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {formatShortId(o._id)} · {o.buyerName} · {formatDate(o.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold tabular-nums">{formatBDT(o.amount)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
