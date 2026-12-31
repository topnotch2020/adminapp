export type LoginPayload = {
  email: string;
  password: string;
};

export type AuthUser = {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  phone?: string;
  role?: string;
};

export type Broker = {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  phone?: string;
  createdAt?: string;
  role?: string;
  status?: "PENDING_VERIFICATION" | "VERIFIED" | "SUSPENDED" | "BLOCKED";
};

export type Property = {
  id?: string;
  _id?: string;
  brokerId?:
    | string
    | {
        _id?: string;
        fname?: string;
        lname?: string;
        email?: string;
        phone?: string;
        role?: string;
        status?: string;
      };
  listingType?: string;
  status?: string;
  /** Set while a listing is rejected and not sent again. Its status is then DRAFTED. */
  rejection?: { reason?: string; rejectedAt?: string };
  bhkType?: string;
  propertyType?: { value?: string; label?: string } | string;
  pricing?: { price?: number; formattedPrice?: string; deposit?: number; maintenance?: number };
  furnishing?: string;
  propertyAge?: string;
  tenantsAllowed?: string[];
  area?: { carpet?: number; builtUp?: number };
  floor?: { totalFloors?: number; level?: string };
  views?: number;
  address?: {
    projectName?: string;
    areaName?: string;
    subArea?: string;
    city?: string;
    pincode?: string;
  };
  broker?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  images?: { url?: string; type?: string; isPrimary?: boolean }[];
  amenities?: string[];
  availableFrom?: string;
  facing?: string;
  expiresAt?: string;
  createdAt?: string;
  updatedAt?: string;
  /** Missing on older listings, which were all posted by brokers. */
  postedBy?: {
    role?: "BROKER" | "ADMIN";
    adminId?: string;
    adminName?: string;
  };
};

export type Notification = {
  _id: string;
  brokerId?:
    | string
    | {
        _id?: string;
        fname?: string;
        lname?: string;
        email?: string;
      };
  propertyId?: string;
  type: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
  unread: boolean;
  createdAt: string;
};

export type StatusCount = {
  status: string;
  count: number;
};

export type DashboardMetrics = {
  brokersTotal?: number;
  adminsTotal?: number;
  propertiesTotal?: number;
  pendingProperties?: number;
  notificationsUnread?: number;
  pendingBrokers?: number;
  verifiedBrokers?: number;
  suspendedBrokers?: number;
  verifiedProperties?: number;
  rentProperties?: number;
  saleProperties?: number;
  waitlistTotal?: number;
  brokersLast7Days?: number;
  propertiesLast7Days?: number;
  propertyStatusBreakdown?: StatusCount[];
  brokerStatusBreakdown?: StatusCount[];
};

export type AnalyticsOverview = {
  rangeDays: number;
  dailyTrend: { date: string; brokers: number; properties: number }[];
  topAreas: { area: string; count: number }[];
  listingMix: { rent: number; sale: number; total: number };
};

export type WaitlistEntry = {
  _id: string;
  email: string;
  source?: string;
  metadata?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
};

export type Pagination = {
  total: number;
  limit: number;
  skip: number;
  hasMore?: boolean;
};

export type AuditLog = {
  id: string;
  event: string;
  message: string;
  actor?: string;
  target?: string;
  unread?: boolean;
  createdAt: string;
};
