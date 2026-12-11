import type { ExpireTimeOption, GenericID, GenericToken, PermissionOption, Query } from "../../common/common.types.ts";
import type { BillingService } from "./billing.types.ts";

interface ProfileListInfo {
  id: GenericID;
  name: string;
  logo_url: string | null;
  from_share?: boolean;
  account?: GenericID;
}

interface ProfileLimit {
  input: number;
  output: number;
  sms: number;
  email: number;
  analysis: number;
  data_records: number;
  run_users: number;
  push_notification: number;
  file_storage: number;
}

type ProfileAddOns = {
  /** Whether the profile has the Custom Domain add-on purchased. */
  custom_dns: boolean;
  /** Whether the profile has the Custom Mobile App add-on purchased. */
  mobile: boolean;
};

interface ProfileInfo {
  info: {
    id: GenericID;
    account: GenericID;
    name: string;
    logo_url: string | null;
    banner_url: string | null;
    created_at: Date;
    updated_at: Date;
  };
  allocation: ProfileLimit;
  addons: ProfileAddOns;
  account_plan: string;
}

interface ProfileSummary {
  limit: ProfileLimit;
  amount: {
    device: number;
    bucket: number;
    dashboard: number;
    dashboard_shared: number;
    analysis: number;
    action: number;
    am: number;
    run_users: number;
    dictionary: number;
    connectors: number;
    networks: number;
    tcore: number;
  };
  limit_used: {
    input: number;
    output: number;
    analysis: number;
    sms: number;
    email: number;
    data_records: number;
    run_users: number;
    push_notification: number;
    file_storage: number;
    tcore: number;
  };
  addons: ProfileAddOns;
}

/**
 * Type for a single usage statistic with timestamp.
 *
 * Not all of the services will be present for every statistic, only if for the usage period the service was used.
 */
type UsageStatistic = Partial<Record<BillingService, number>> & {
  /** Timestamp for the usage statistic. */
  time: Date;
};

interface AuditLog {
  events?: {
    resourceName: string;
    message: string;
    resourceID: GenericID;
    who: GenericID;
    date: Date;
  }[];
  statistics?: {
    recordsMatched: number;
    recordsScanned: number;
    bytesScanned: number;
  };
  status?: "Running" | "Complete" | "Failed" | "Timeout" | "Unknown";
  queryId: string;
}

type resourceNameType =
  | "action"
  | "am"
  | "analysis"
  | "connector"
  | "dashboard"
  | "device"
  | "dictionary"
  | "network"
  | "profile"
  | "run"
  | "runuser";
interface AuditLogFilter {
  resourceID?: GenericID;
  resourceName?: resourceNameType;
  find?: "*" | string;
  start_date?: Date;
  end_date?: Date;
  limit?: number;
}

interface AddonInfo {
  id: GenericID;
  name: string;
  logo_url: string | null;
}

type DateFixed = {
  /** Timestamp for fetching the hourly statistics in a day. */
  date?: string | Date | undefined;
};

type DateRange = {
  /** Starting date for fetching statistics in a interval. */
  start_date: string | Date;
  /** End date for fetching statistics in a interval. */
  end_date: string | Date;
  /**
   * Periodicity of the statistics to fetch.
   *
   * @default "hour"
   */
  periodicity: "hour" | "day" | "month";
};

type StatisticsDate = {
  /**
   * Timezone to be used in the statistics entries.
   *
   * @default "UTC"
   */
  timezone?: string;
} & (DateFixed | DateRange);

type ProfileTeam = {
  active: boolean;
  created_at: Date;
  email: string;
  id: string;
  name: string;
};

/** A Profile Token as listed by `profiles.tokenList`. */
interface ProfileTokenDataList {
  /** Id of the token. Use it to delete the token. */
  id: GenericID;
  name: string;
  permission: PermissionOption;
  /** Where the token was created, such as `api`. Not available as a list field. */
  origin?: string;
  expire_time: ExpireTimeOption;
  created_at: Date;
  created_by: string | null;
  /** Last time the token authorized a request, or `null` when it was never used. */
  last_used_at: Date | null;
  /**
   * The token value, answered by older servers only. Newer servers show the value once, when the token is created,
   * and never list it: asking for `token` answers `id` instead.
   */
  token?: string;
}

/**
 * Query for `profiles.tokenList`. Sorts by `name`, `permission` or `created_at`; filters by `name`, `permission` or
 * `token`.
 */
interface ProfileTokenListQuery extends Omit<
  Query<ProfileTokenDataList, "name" | "permission" | "created_at">,
  "fields" | "filter"
> {
  /** Fields to answer. */
  fields?: Exclude<keyof ProfileTokenDataList, "origin">[];
  /** Filter object. `token` matches the whole token value. */
  filter?: Partial<Pick<ProfileTokenDataList, "name" | "permission" | "token">>;
}

/** The answer of `profiles.tokenCreate`. The token value is shown only here; store it safely. */
type ProfileTokenCreateResponse = {
  /** The token value. */
  token: GenericToken;
  /** Id of the token. Use it to delete the token. */
  id: GenericID;
  name: string;
  /** Id of the profile that owns the token. */
  profile: GenericID;
  permission: PermissionOption;
  /** Where the token was created, such as `api`. */
  origin: string;
  created_by: string | null;
  renew_count: number;
  /** Last time the token authorized a request; `null` for a new token. */
  last_used_at: Date | null;
  /** When the token expires. Absent when the token never expires. */
  expire_time?: Date;
};

export type {
  ProfileListInfo,
  ProfileAddOns,
  ProfileInfo,
  ProfileTeam,
  UsageStatistic,
  AuditLog,
  AuditLogFilter,
  AddonInfo,
  ProfileSummary,
  StatisticsDate,
  ProfileTokenDataList,
  ProfileTokenCreateResponse,
  ProfileTokenListQuery,
};
