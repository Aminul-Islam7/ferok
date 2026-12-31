"use client"

import { useCallback, useEffect, useState } from "react"
import { Search, ShieldBan, ShieldCheck, Store } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatDate, getInitials } from "@/lib/format"
import type { UserProfile } from "@/lib/types"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [target, setTarget] = useState<{ user: UserProfile; action: "ban" | "promote" } | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (q = "") => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const qs = q.trim() ? `?search=${encodeURIComponent(q.trim())}&role=user&limit=50` : "?limit=50"
      const data = await apiRequest<UserProfile[]>(`/api/users${qs}`, { token })
      setUsers(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load users.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<UserProfile[]>("/api/users?limit=50", { token })
        if (active) setUsers(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load users.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  async function runAction() {
    if (!target) return
    setBusy(true)
    try {
      const token = await getClientJwtToken()
      if (target.action === "ban") {
        const nextBanned = !target.user.isBanned
        await apiRequest(`/api/users/${target.user._id}/ban`, {
          method: "PATCH",
          token,
          body: { isBanned: nextBanned },
        })
        toast.success(nextBanned ? "User suspended" : "User restored")
      } else {
        await apiRequest(`/api/users/${target.user._id}/promote`, {
          method: "PATCH",
          token,
          body: { businessName: `${target.user.name} Store` },
        })
        toast.success("User promoted to approved seller")
      }
      setTarget(null)
      await load(search)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Manage Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search platform accounts, suspend violators, or promote buyers to approved sellers.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void load(search)
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or email..."
              className="h-10 w-56 rounded-full pl-9"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" className="rounded-full">
            Search
          </Button>
        </form>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load(search)} /> : null}
      {loading ? (
        <TableRowsSkeleton rows={6} cols={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Users table">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-9">
                          <AvatarImage src={u.profileImage || undefined} alt="" />
                          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                            {getInitials(u.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{u.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize text-sm">{u.role}</TableCell>
                    <TableCell className="tabular-nums text-sm">{u.orderCount || 0}</TableCell>
                    <TableCell>
                      <StatusBadge status={u.isBanned ? "banned" : "active"} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      {u.role !== "admin" ? (
                        <div className="flex items-center justify-end gap-1.5">
                          {u.role === "user" ? (
                            <Button
                              size="xs"
                              variant="secondary"
                              onClick={() => setTarget({ user: u, action: "promote" })}
                              className="rounded-full"
                            >
                              <Store data-icon="inline-start" aria-hidden="true" />
                              Promote
                            </Button>
                          ) : null}
                          <Button
                            size="xs"
                            variant={u.isBanned ? "outline" : "destructive"}
                            onClick={() => setTarget({ user: u, action: "ban" })}
                            className="rounded-full"
                          >
                            {u.isBanned ? (
                              <>
                                <ShieldCheck data-icon="inline-start" aria-hidden="true" />
                                Unban
                              </>
                            ) : (
                              <>
                                <ShieldBan data-icon="inline-start" aria-hidden="true" />
                                Ban
                              </>
                            )}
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

      <ConfirmDialog
        open={Boolean(target)}
        onOpenChange={(open) => !open && setTarget(null)}
        title={
          target?.action === "promote"
            ? "Promote user to seller?"
            : target?.user.isBanned
              ? "Restore this account?"
              : "Suspend this account?"
        }
        description={
          target?.action === "promote"
            ? `${target.user.name} will gain immediate approved seller access.`
            : `${target?.user.name || "This user"} will ${target?.user.isBanned ? "regain access" : "be blocked from signing in or transacting"}.`
        }
        confirmLabel={
          target?.action === "promote"
            ? "Promote"
            : target?.user.isBanned
              ? "Unban User"
              : "Ban User"
        }
        destructive={target?.action === "ban" && !target?.user.isBanned}
        loading={busy}
        onConfirm={() => void runAction()}
      />
    </div>
  )
}
