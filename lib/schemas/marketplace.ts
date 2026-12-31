import { z } from "zod"

export const listingConditions = ["new", "like-new", "used", "refurbished"] as const

export const listingFormSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(120),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(3000),
  price: z
    .number({ error: "Enter a valid price" })
    .positive("Price must be greater than zero")
    .max(100000000, "Price is too high"),
  categoryId: z.string().trim().min(1, "Select a category"),
  condition: z.enum(listingConditions, { error: "Select item condition" }),
  location: z.string().trim().min(2, "Enter city or area").max(120),
  images: z
    .array(z.string().trim().url("Invalid image URL"))
    .min(1, "Upload at least 1 product image")
    .max(8, "Maximum 8 images allowed"),
})

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(60),
  description: z.string().trim().max(300).optional(),
  image: z.string().trim().url("Enter a valid image URL").or(z.literal("")).optional(),
  isActive: z.boolean(),
})

export const sellerApplicationSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required").max(120),
  businessDescription: z
    .string()
    .trim()
    .min(10, "Describe what you plan to sell (min 10 characters)")
    .max(1000),
  nidOrDocument: z.string().trim().url("Upload your NID or verification document"),
})

export const checkoutSchema = z.object({
  shippingAddress: z
    .string()
    .trim()
    .min(10, "Enter your complete street address, area, and city")
    .max(500),
})

export const reviewFormSchema = z.object({
  rating: z.number({ error: "Select a rating" }).int().min(1, "Select a rating").max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Write a short review (min 5 characters)")
    .max(800),
})

export const profileFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  profileImage: z.string().trim().url("Enter a valid image URL").or(z.literal("")).optional(),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
  businessName: z.string().trim().max(120).optional(),
  businessDescription: z.string().trim().max(1000).optional(),
})

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email address"),
  subject: z.string().trim().min(4, "Subject must be at least 4 characters").max(120),
  message: z.string().trim().min(15, "Message must be at least 15 characters").max(2000),
})

export type ListingFormValues = z.infer<typeof listingFormSchema>
export type CategoryFormValues = z.infer<typeof categoryFormSchema>
export type SellerApplicationValues = z.infer<typeof sellerApplicationSchema>
export type CheckoutValues = z.infer<typeof checkoutSchema>
export type ReviewFormValues = z.infer<typeof reviewFormSchema>
export type ProfileFormValues = z.infer<typeof profileFormSchema>
export type ContactFormValues = z.infer<typeof contactFormSchema>
