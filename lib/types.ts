export type UserRole = "user" | "seller" | "admin"
export type SellerStatus = "pending" | "approved" | "rejected" | null
export type ListingCondition = "new" | "like-new" | "used" | "refurbished"
export type ListingStatus = "pending" | "approved" | "active" | "rejected" | "sold"
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded"

export type UserProfile = {
  _id: string
  name: string
  email: string
  profileImage: string
  phone: string
  address: string
  role: UserRole
  sellerStatus: SellerStatus
  businessName: string
  businessDescription: string
  isBanned: boolean
  wishlist: string[]
  createdAt: string | null
  updatedAt: string | null
  orderCount?: number
  listingCount?: number
  salesCount?: number
  salesRevenue?: number
}

export type PublicSeller = {
  _id: string
  name: string
  profileImage: string
  businessName: string
  businessDescription: string
  sellerStatus: SellerStatus
  createdAt: string | null
  avgRating?: number
  reviewCount?: number
}

export type Category = {
  _id: string
  name: string
  slug: string
  description: string
  image: string
  isActive: boolean
  listingCount: number
  createdAt: string | null
}

export type Listing = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string | null
  categoryName: string
  categorySlug: string
  condition: ListingCondition
  location: string
  sellerId: string | null
  seller: PublicSeller | null
  avgRating?: number
  reviewCount?: number
  status: ListingStatus
  isFeatured: boolean
  views: number
  createdAt: string | null
  updatedAt: string | null
  related?: Listing[]
}

export type Order = {
  _id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: string
  createdAt: string | null
  updatedAt: string | null
  hasReview: boolean
  payment: {
    _id: string
    transactionId: string
    method: string
    status: PaymentStatus
    createdAt: string | null
  } | null
  listing: {
    _id: string
    title: string
    price: number
    condition: ListingCondition
    location: string
    image: string
    status: ListingStatus
  } | null
  buyer: {
    _id: string
    name: string
    email: string
    profileImage: string
    phone: string
  } | null
  seller: PublicSeller | null
}

export type PaymentRecord = {
  _id: string
  orderId: string
  transactionId: string
  stripeSessionId: string | null
  amount: number
  method: string
  status: PaymentStatus
  createdAt: string | null
  listingTitle: string
  buyer: { _id: string; name: string; email: string } | null
  seller: { _id: string; name: string; businessName: string } | null
}

export type Review = {
  _id: string
  orderId: string
  reviewerId: string
  sellerId: string
  listingId: string
  rating: number
  comment: string
  createdAt: string | null
  reviewer: { _id: string; name: string; profileImage: string } | null
  seller: PublicSeller | null
  listing: { _id: string; title: string; image: string } | null
}

export type EligibleReviewOrder = {
  orderId: string
  listingId: string
  listingTitle: string
  listingImage: string
  sellerName: string
  amount: number
  deliveredAt: string
}

export type SellerApplication = {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: "pending" | "approved" | "rejected"
  note: string
  reviewedBy: string | null
  reviewedAt: string | null
  createdAt: string | null
  applicant: {
    _id: string
    name: string
    email: string
    profileImage: string
    role: UserRole
    sellerStatus: SellerStatus
    isBanned: boolean
  } | null
}

export type AssistantSuggestion = {
  _id: string
  title: string
  price: number
  condition: ListingCondition
  location: string
  categoryName: string
  image: string
  isFeatured: boolean
}

export type AssistantResponse = {
  reply: string
  gated: boolean
  intent: string
  suggestedListings: AssistantSuggestion[]
}

export type ConversationThread = {
  listingId: string
  otherUserId: string
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
  listing: { _id: string; title: string; price: number; image: string } | null
  otherUser: { _id: string; name: string; profileImage: string } | null
}

export type ChatMessage = {
  _id: string
  listingId: string
  senderId: string
  receiverId: string
  text: string
  createdAt: string
}

export type UserDashboardData = {
  stats: {
    totalOrders: number
    deliveredOrders: number
    activeOrders: number
    totalSpent: number
    wishlistCount: number
    reviewCount: number
  }
  recentOrders: {
    _id: string
    listingId: string
    listingTitle: string
    listingImage: string
    sellerName: string
    amount: number
    status: OrderStatus
    paymentStatus: PaymentStatus
    createdAt: string
  }[]
  recentReviews: {
    _id: string
    listingId: string
    listingTitle: string
    rating: number
    comment: string
    createdAt: string
  }[]
}

export type SellerDashboardData = {
  stats: {
    totalListings: number
    activeListings: number
    pendingListings: number
    soldListings: number
    rejectedListings: number
    totalViews: number
    totalOrders: number
    pendingShipments: number
    totalRevenue: number
    avgRating: number
    reviewCount: number
  }
  listingStatusChart: { status: string; count: number }[]
  monthlyRevenue: { month: string; key: string; revenue: number; orders: number }[]
  recentOrders: {
    _id: string
    listingId: string
    listingTitle: string
    listingImage: string
    buyerName: string
    amount: number
    status: OrderStatus
    paymentStatus: PaymentStatus
    createdAt: string
  }[]
}

export type AdminDashboardData = {
  stats: {
    totalUsers: number
    totalBuyers: number
    totalSellers: number
    pendingSellers: number
    approvedSellers: number
    pendingApplications: number
    totalListings: number
    activeListings: number
    pendingListings: number
    soldListings: number
    rejectedListings: number
    totalOrders: number
    paidOrders: number
    totalRevenue: number
  }
  listingStatusChart: { status: string; count: number }[]
  monthlyTrends: {
    key: string
    month: string
    orders: number
    revenue: number
    listings: number
  }[]
  popularCategories: { categoryId: string; name: string; count: number }[]
  sellerApprovalTrends: {
    key: string
    month: string
    pending: number
    approved: number
    rejected: number
  }[]
  topSellers: { sellerId: string; name: string; revenue: number; orders: number }[]
}
