"use client"

import { useCallback, useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { categoryFormSchema, type CategoryFormValues } from "@/lib/schemas/marketplace"
import type { Category } from "@/lib/types"

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: "", description: "", image: "", isActive: true },
  })

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<Category[]>("/api/categories/admin/all", { token })
      setItems(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load categories.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Category[]>("/api/categories/admin/all", { token })
        if (active) setItems(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load categories.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  function openCreate() {
    setEditing(null)
    form.reset({ name: "", description: "", image: "", isActive: true })
    setDialogOpen(true)
  }

  function openEdit(cat: Category) {
    setEditing(cat)
    form.reset({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      isActive: cat.isActive,
    })
    setDialogOpen(true)
  }

  async function onSubmit(values: CategoryFormValues) {
    try {
      const token = await getClientJwtToken()
      if (editing) {
        await apiRequest(`/api/categories/${editing._id}`, {
          method: "PATCH",
          token,
          body: values,
        })
        toast.success("Category updated")
      } else {
        await apiRequest("/api/categories", {
          method: "POST",
          token,
          body: values,
        })
        toast.success("Category created")
      }
      setDialogOpen(false)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Save failed")
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/categories/${deleteTarget._id}`, {
        method: "DELETE",
        token,
      })
      toast.success("Category deleted")
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete category")
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Manage Categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, or deactivate categories. Deletion is blocked when listings exist.
          </p>
        </div>
        <Button className="rounded-full px-5" onClick={openCreate}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <TableRowsSkeleton rows={6} cols={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Listings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((cat) => (
                  <TableRow key={cat._id}>
                    <TableCell>
                      <p className="text-sm font-semibold">{cat.name}</p>
                      <p className="max-w-[260px] truncate text-xs text-muted-foreground">
                        {cat.description}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {cat.slug}
                    </TableCell>
                    <TableCell className="tabular-nums text-sm">{cat.listingCount}</TableCell>
                    <TableCell>
                      <StatusBadge status={cat.isActive ? "active" : "inactive"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Edit category"
                          onClick={() => openEdit(cat)}
                          className="rounded-full"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Delete category"
                          onClick={() => setDeleteTarget(cat)}
                          className="rounded-full text-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="overflow-hidden sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editing ? "Edit Category" : "New Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="cat-name">Name</FieldLabel>
                    <Input {...field} id="cat-name" className="h-10 rounded-xl" />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
              <Controller
                name="description"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="cat-desc">Description</FieldLabel>
                    <Textarea {...field} id="cat-desc" rows={3} className="rounded-xl" />
                  </Field>
                )}
              />
              <Controller
                name="image"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="cat-img">Image URL</FieldLabel>
                    <Input {...field} id="cat-img" placeholder="https://..." className="h-10 rounded-xl" />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
              <Controller
                name="isActive"
                control={form.control}
                render={({ field }) => (
                  <div className="flex items-center justify-between rounded-xl bg-surface-subtle p-3">
                    <FieldLabel htmlFor="cat-active">Active on marketplace</FieldLabel>
                    <Switch
                      id="cat-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting} className="rounded-full">
                {form.formState.isSubmitting ? "Saving..." : "Save Category"}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete category?"
        description={`Delete "${deleteTarget?.name || ""}"? Categories with attached listings cannot be removed.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
