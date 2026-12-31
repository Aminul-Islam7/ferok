"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Heart, ShoppingBag, Star, Wallet } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorPanel } from "@/components/shared/error-panel"
import { DashboardStatsSkeleton, TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatDate, formatShortId } from "@/lib/format"
import type { UserDashboardData } from "@/lib/types"

export default function UserDashboardOverview() {
  const [data, setData] = useState<UserDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const res = await apiRequest<UserDashboardData>("/api/dashboard/user", { token })
      setData(res)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load dashboard overview.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const res = await apiRequest<UserDashboardData>("/api/dashboard/user", { token })
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load dashboard overview.")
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
          <h1 className="font-display text-3xl font-bold tracking-tight">Buyer Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your orders, saved listings, spending, and submitted reviews.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          render={<Link href="/listings" />}
          nativeButton={false}
        >
          Browse Marketplace
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}

      {loading ? (
        <>
          <DashboardStatsSkeleton count={4} />
          <TableRowsSkeleton rows={4} cols={4} />
        </>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={data.stats.totalOrders}
              hint={`${data.stats.deliveredOrders} delivered`}
              icon={ShoppingBag}
            />
            <StatCard
              label="Total Spent"
              value={formatBDT(data.stats.totalSpent)}
              hint="Verified paid orders"
              icon={Wallet}
            />
            <StatCard
              label="Wishlist Saved"
              value={data.stats.wishlistCount}
              hint="Ready to buy later"
              icon={Heart}
            />
            <StatCard
              label="Reviews Submitted"
              value={data.stats.reviewCount}
              hint="From delivered orders"
              icon={Star}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Orders */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
                <Link
                  href="/dashboard/user/orders"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <EmptyState
                  title="No orders yet"
                  description="Purchased items will appear here."
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {data.recentOrders.map((o) => (
                    <Link
                      key={o._id}
                      href={`/dashboard/user/orders/${o._id}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle/70 p-3.5 transition-colors hover:bg-surface-subtle"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{o.listingTitle}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatShortId(o._id)} · {formatDate(o.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-sm font-bold tabular-nums">
                          {formatBDT(o.amount)}
                        </span>
                        <StatusBadge status={o.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Reviews */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Recent Reviews</h2>
                <Link
                  href="/dashboard/user/reviews"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Manage
                </Link>
              </div>
              {data.recentReviews.length === 0 ? (
                <EmptyState
                  icon={Star}
                  title="No reviews yet"
                  description="Rate sellers once your delivered orders arrive."
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {data.recentReviews.map((r) => (
                    <div key={r._id} className="rounded-xl bg-surface-subtle/70 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{r.listingTitle}</p>
                        <span className="text-xs font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                          {r.rating} ★
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {r.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
