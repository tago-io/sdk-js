import type { OTPType } from "../types.ts";

/**
 * Request configuration interface for API requests (replaces AxiosRequestConfig)
 */
export interface RequestConfig {
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  data?: any;
  params?: Record<string, any>;
  timeout?: number;
  /** Attempts for this request, including the first. Defaults to the SDK-wide setting. */
  attempts?: number;
}

/**
 * Metadata interface for data enrichment and visualization
 */
interface Metadata {
  color?: string;
  x?: string | number;
  y?: string | number;
  label?: string;
  file?: {
    url: string;
    md5: string;
    path: string;
  };
  icon?: string;
  fixed_position?: {
    [key: string]: {
      color: string;
      icon: string;
      value: string;
      x: string;
      y: string;
    };
  };
  sentValues?: { label: string; value: string | number | boolean }[];
  old_value?: string | number | boolean;
  [key: string]: any;
}

/** Latitude coordinate type */
type Latitude = number;
/** Longitude coordinate type */
type Longitude = number;
/** GeoJSON Point location format */
type LocationGeoJSON = {
  type: "Point";
  coordinates: [Longitude, Latitude];
};

/** Latitude/Longitude location format */
type LocationLatLng = { lat: number; lng: number };

/** Type for the data returned from the API. */
interface Data {
  /** Data ID. */
  id: string;
  /** ID of the device holding the data. */
  device: GenericID;
  /**
   * ID of the device holding the data.
   *
   * @deprecated Deprecating this in favor of `device`.
   */
  origin?: GenericID;
  /** Name of the variable for the data. */
  variable: string;
  /** Data value. */
  value?: string | number | boolean;
  /** Group for the data. Used for grouping different data values. */
  group?: string;
  /**
   * Series for the data. Used for grouping different data values.
   *
   * @deprecated Deprecating this in favor of `group`.
   */
  serie?: string;
  /** Unit for the data value. */
  unit?: string;
  /** Location for the data value. */
  location?: LocationGeoJSON;
  /** Metadata for the data value. */
  metadata?: Metadata;
  /** Timestamp for the data value. */
  time: Date;
  /** Timestamp for the data value. Determined by the API. */
  created_at?: Date;
}

/** Type for creating data and sending it to the API. */
type DataCreate = Required<Pick<Data, "variable">> &
  Partial<
    Omit<Data, "id" | "device" | "origin" | "location" | "time" | "created_at"> & {
      /** Location for the data value. */
      location: LocationGeoJSON | LocationLatLng | null;
      /** Timestamp for the data value. */
      time: string | Date;
    }
  >;

/** Type for editing data and sending it to the API. */
type DataEdit = Required<Pick<Data, "id">> &
  Partial<Pick<DataCreate, "value" | "group" | "serie" | "unit" | "metadata" | "time" | "location">>;

interface TagsObj {
  key: string;
  value: string;
}

type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[P] extends object
      ? RecursivePartial<T[P]>
      : T[P];
};
interface Query<T, U> {
  /** Page of list starting from 1 */
  page?: number;
  /** Amount of items will return. */
  amount?: number;
  /** Array of field names. */
  fields?: (keyof T)[];
  /** Filter object. */
  filter?: RecursivePartial<T>;
  /** Tuple with a field and an order */
  orderBy?: [Extract<keyof T, U>, "asc" | "desc"];
}

/** ID used on TagoIO, string with 24 character */
type GenericID = string;

type GenericIDPair = `${string}:${string}`;

/** Token used on TagoIO, string with 36 characters */
type GenericToken = string;

type Base64 = string;

type PermissionOption = "write" | "read" | "full" | "deny";

type ExpireTimeOption = "never" | Date;

type ExportOption = "csv" | "json" | "xml";

type Conditionals = "<" | ">" | "=" | "!" | "><" | "*";

type RunTypeOptions =
  | "node-legacy"
  | "python-legacy"
  | "node-rt2025"
  | "python-rt2025"
  | "deno-rt2025"
  | "luau-rt2026"
  | "other";

type TokenCreateResponse = { token: GenericToken; expire_date: ExpireTimeOption; permission: PermissionOption };

type RefType = "dashboard";

interface TokenDataList {
  token: GenericToken;
  name: string;
  type: string;
  permission: PermissionOption;
  serie_number: string | null;
  last_authorization: Date | null;
  verification_code: string | null;
  expire_time: ExpireTimeOption;
  ref_id: string;
  created_at: Date;
  created_by: string | null;
}

interface Authenticator {
  email: string;
  password: string;
  /** The "pin_code" field is required when 2FA is activated */
  pin_code?: string;
  /** The "otp_type" field is required when 2FA is activated */
  otp_type?: OTPType;
}

interface TokenData {
  /** A name for the token. */
  name: string;
  /**
   * The time for when the token should expire.
   * It will be randomly generated if not included.
   * Accepts “never” as value.
   */
  expire_time?: ExpireTimeOption;
  /** Token permission should be 'write', 'read' or 'full'. */
  permission: PermissionOption;
  /** [optional] The serial number of the device. */
  serie_number?: string;
  /** [optional] Verification code to validate middleware requests. */
  verification_code?: string;
  /** [optional] Middleware or type of the device that will be added. */
  middleware?: string;
}

interface ListTokenQuery extends Query<
  TokenDataList,
  "name" | "permission" | "serie_number" | "verification_code" | "created_at"
> {}

export type {
  Data,
  DataCreate,
  DataEdit,
  TagsObj,
  Query,
  Base64,
  GenericID,
  GenericIDPair,
  GenericToken,
  PermissionOption,
  ExpireTimeOption,
  ExportOption,
  Conditionals,
  TokenCreateResponse,
  RunTypeOptions,
  RefType,
  ListTokenQuery,
  TokenData,
  TokenDataList,
  RecursivePartial,
  Authenticator,
};
