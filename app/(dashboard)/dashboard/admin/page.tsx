"use client"

import { useCallback, useEffect, useState } from "react"
import {
  BadgeCheck,
  ListChecks,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { StatCard } from "@/components/dashboard/stat-card"
import { ErrorPanel } from "@/components/shared/error-panel"
import { ChartSkeleton, DashboardStatsSkeleton } from "@/components/shared/page-skeletons"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT } from "@/lib/format"
import type { AdminDashboardData } from "@/lib/types"

export default function AdminDashboardOverview() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const res = await apiRequest<AdminDashboardData>("/api/dashboard/admin", { token })
      setData(res)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load platform analytics.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const res = await apiRequest<AdminDashboardData>("/api/dashboard/admin", { token })
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load platform analytics.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Platform Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Live marketplace metrics generated directly via MongoDB aggregation pipelines.
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}

      {loading ? (
        <>
          <DashboardStatsSkeleton count={5} />
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Total Users"
              value={data.stats.totalUsers}
              hint={`${data.stats.totalBuyers} buyers`}
              icon={Users}
            />
            <StatCard
              label="Sellers"
              value={data.stats.totalSellers}
              hint={`${data.stats.approvedSellers} approved · ${data.stats.pendingSellers} pending`}
              icon={BadgeCheck}
            />
            <StatCard
              label="Listings"
              value={data.stats.totalListings}
              hint={`${data.stats.activeListings} active · ${data.stats.pendingListings} pending · ${data.stats.soldListings} sold`}
              icon={ListChecks}
            />
            <StatCard
              label="Orders"
              value={data.stats.totalOrders}
              hint={`${data.stats.paidOrders} paid`}
              icon={ShoppingBag}
            />
            <StatCard
              label="Total Revenue"
              value={formatBDT(data.stats.totalRevenue)}
              hint={`${data.stats.pendingApplications} app(s) pending`}
              icon={Wallet}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Monthly Orders & Listings */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">
                Monthly Order &amp; Revenue Trends
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyTrends}>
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
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue (৳)"
                      stroke="var(--chart-1)"
                      fill="var(--chart-1)"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="orders"
                      name="Orders"
                      stroke="var(--chart-2)"
                      fill="var(--chart-2)"
                      fillOpacity={0.12}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Popular Categories */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">Popular Categories</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.popularCategories} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis type="number" allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "12px",
                      }}
                    />
                    <Bar dataKey="count" name="Listings" fill="var(--chart-1)" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Listing Statuses */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">
                Listing Status Breakdown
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

            {/* Seller Approval Trends */}
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">
                Seller Approval Trends
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.sellerApprovalTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "12px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="approved" fill="var(--chart-1)" stackId="a" />
                    <Bar dataKey="pending" fill="var(--chart-4)" stackId="a" />
                    <Bar dataKey="rejected" fill="var(--destructive)" stackId="a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
