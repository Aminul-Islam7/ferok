"use client"

import { useCallback, useEffect, useState } from "react"
import { Check, ExternalLink, ShieldBan, ShieldCheck, X } from "lucide-react"
import { toast } from "sonner"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatDate } from "@/lib/format"
import type { SellerApplication, UserProfile } from "@/lib/types"

export default function AdminSellersPage() {
  const [applications, setApplications] = useState<SellerApplication[]>([])
  const [sellers, setSellers] = useState<UserProfile[]>([])
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const sellerQs =
        statusFilter === "all"
          ? "?role=seller&limit=50"
          : `?role=seller&sellerStatus=${statusFilter}&limit=50`
      const [apps, sellerList] = await Promise.all([
        apiRequest<SellerApplication[]>("/api/seller-applications", { token }),
        apiRequest<UserProfile[]>(`/api/users${sellerQs}`, { token }),
      ])
      setApplications(apps)
      setSellers(sellerList)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load sellers.")
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const sellerQs =
          statusFilter === "all"
            ? "?role=seller&limit=50"
            : `?role=seller&sellerStatus=${statusFilter}&limit=50`
        const [apps, sellerList] = await Promise.all([
          apiRequest<SellerApplication[]>("/api/seller-applications", { token }),
          apiRequest<UserProfile[]>(`/api/users${sellerQs}`, { token }),
        ])
        if (active) { setApplications(apps); setSellers(sellerList) }
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load sellers.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [statusFilter])

  async function reviewApp(id: string, status: "approved" | "rejected") {
    setBusyId(id)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/seller-applications/${id}/review`, {
        method: "PATCH",
        token,
        body: { status },
      })
      toast.success(`Application ${status}`)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Review failed")
    } finally {
      setBusyId(null)
    }
  }

  async function toggleSuspend(seller: UserProfile) {
    setBusyId(seller._id)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/users/${seller._id}/ban`, {
        method: "PATCH",
        token,
        body: { isBanned: !seller.isBanned },
      })
      toast.success(seller.isBanned ? "Seller restored" : "Seller suspended")
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Update failed")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manage Sellers</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review NID verification applications, approve or reject stores, and manage seller
          standing.
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}

      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications">
            Applications ({applications.filter((a) => a.status === "pending").length} pending)
          </TabsTrigger>
          <TabsTrigger value="accounts">All Sellers ({sellers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="pt-4">
          {loading ? (
            <TableRowsSkeleton rows={4} cols={5} />
          ) : (
            <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business</TableHead>
                      <TableHead>Applicant</TableHead>
                      <TableHead>Document</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((app) => (
                      <TableRow key={app._id}>
                        <TableCell>
                          <p className="text-sm font-semibold">{app.businessName}</p>
                          <p className="max-w-[240px] truncate text-xs text-muted-foreground">
                            {app.businessDescription}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm">
                          <p>{app.applicant?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">{app.applicant?.email}</p>
                        </TableCell>
                        <TableCell>
                          {app.nidOrDocument ? (
                            <a
                              href={app.nidOrDocument}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                              View NID
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={app.status} />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground tabular-nums">
                          {formatDate(app.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          {app.status === "pending" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="xs"
                                disabled={busyId === app._id}
                                onClick={() => void reviewApp(app._id, "approved")}
                                className="rounded-full"
                              >
                                <Check data-icon="inline-start" aria-hidden="true" />
                                Approve
                              </Button>
                              <Button
                                size="xs"
                                variant="destructive"
                                disabled={busyId === app._id}
                                onClick={() => void reviewApp(app._id, "rejected")}
                                className="rounded-full"
                              >
                                <X data-icon="inline-start" aria-hidden="true" />
                                Reject
                              </Button>
                            </div>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="accounts" className="flex flex-col gap-4 pt-4">
          <div className="flex flex-wrap gap-2">
            {["all", "approved", "pending", "rejected"].map((st) => (
              <Button
                key={st}
                size="sm"
                variant={statusFilter === st ? "default" : "outline"}
                onClick={() => setStatusFilter(st)}
                className="rounded-full capitalize"
              >
                {st}
              </Button>
            ))}
          </div>

          {loading ? (
            <TableRowsSkeleton rows={5} cols={5} />
          ) : (
            <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Store</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Listings</TableHead>
                      <TableHead>Sales Revenue</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sellers.map((s) => (
                      <TableRow key={s._id}>
                        <TableCell>
                          <p className="text-sm font-semibold">{s.businessName || s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.email}</p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={s.isBanned ? "banned" : s.sellerStatus || "pending"} />
                        </TableCell>
                        <TableCell className="tabular-nums text-sm">{s.listingCount || 0}</TableCell>
                        <TableCell className="font-semibold tabular-nums">
                          {formatBDT(s.salesRevenue || 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="xs"
                            variant={s.isBanned ? "outline" : "destructive"}
                            disabled={busyId === s._id}
                            onClick={() => void toggleSuspend(s)}
                            className="rounded-full"
                          >
                            {s.isBanned ? (
                              <>
                                <ShieldCheck data-icon="inline-start" aria-hidden="true" />
                                Restore
                              </>
                            ) : (
                              <>
                                <ShieldBan data-icon="inline-start" aria-hidden="true" />
                                Suspend
                              </>
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
