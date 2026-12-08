import TagoIOModule, { type GenericModuleParams } from "../../common/TagoIOModule.ts";
import Access from "./Access.ts";
import Account from "./Account.ts";
import Actions from "./Actions.ts";
import AI from "./AI.ts";
import Analyses from "./Analyses.ts";
import Billing from "./Billing.ts";
import Buckets from "./Buckets.ts";
import Dashboards from "./Dashboards.ts";
import Devices from "./Devices.ts";
import Dictionaries from "./Dictionaries.ts";
import Entities from "./Entities.ts";
import Files from "./Files.ts";
import Integration from "./Integration.ts";
import Notifications from "./Notifications.ts";
import PaymentHistory from "./PaymentHistory.ts";
import PaymentMethods from "./PaymentMethods.ts";
import Plan from "./Plan.ts";
import Profile from "./Profile.ts";
import Run from "./Run.ts";
import Secrets from "./Secrets.ts";
import SQL from "./SQL.ts";
import ServiceAuthorization from "./ServiceAuthorization.ts";
import TagoCores from "./TagoCores.ts";
import Tags from "./Tags.ts";
import Template from "./Template.ts";

/**
 * Main API resource manager for TagoIO
 *
 * This class provides access to all TagoIO API resources including devices, analyses,
 * dashboards, users, billing, and more. It serves as the central hub for managing
 * your TagoIO account and resources using your Profile Token.
 *
 * A Profile Token with `read` permission is refused on `devices.create`, `entities.create`, `entities.edit`, the
 * entity schema methods (`editSchemaIndex`, `renameField`, `updateField`, `deleteField`, `deleteIndex`),
 * `run.loginAsUser`, and `notifications.registerDevice` and `unRegisterDevice`. Use a `write` or `full` token for
 * these.
 *
 * @example Basic usage
 * ```ts
 * import { Resources } from "@tago-io/sdk";
 *
 * const resources = new Resources({ token: "your-profile-token" });
 *
 * // List all devices
 * const devices = await resources.devices.list();
 *
 * // Create a new device
 * const newDevice = await resources.devices.create({
 *   name: "My Device",
 *   connector: "my-connector-id"
 * });
 * ```
 *
 * @example Static methods for quick access
 * ```ts
 * // Using static methods for one-off operations
 * const devices = await Resources.devices.list();
 * const account = await Resources.account.info();
 * ```
 *
 * @example Resource management
 * ```ts
 * const resources = new Resources({ token: "your-profile-token" });
 *
 * // Manage dashboards
 * const dashboards = await resources.dashboards.list();
 *
 * // Manage users and access
 * const profile = await resources.profile.info();
 * const billing = await resources.billing.getUsageQuota();
 * ```
 */
class Resources extends TagoIOModule<GenericModuleParams> {
  constructor(params?: GenericModuleParams) {
    super({ token: process.env.T_ANALYSIS_TOKEN, ...params });
  }

  public account: Account = new Account(this.params);
  static get account(): Account {
    return new Resources().account;
  }

  public actions: Actions = new Actions(this.params);
  static get actions(): Actions {
    return new Resources().actions;
  }

  public ai: AI = new AI(this.params);
  static get ai(): AI {
    return new Resources().ai;
  }

  public analysis: Analyses = new Analyses(this.params);
  static get analysis(): Analyses {
    return new Resources().analysis;
  }

  public buckets: Buckets = new Buckets(this.params);
  static get buckets(): Buckets {
    return new Resources().buckets;
  }

  public files: Files = new Files(this.params);
  static get files(): Files {
    return new Resources().files;
  }

  public dashboards: Dashboards = new Dashboards(this.params);
  static get dashboards(): Dashboards {
    return new Resources().dashboards;
  }

  public devices: Devices = new Devices(this.params);
  static get devices(): Devices {
    return new Resources().devices;
  }

  public dictionaries: Dictionaries = new Dictionaries(this.params);
  static get dictionaries(): Dictionaries {
    return new Resources().dictionaries;
  }

  public billing: Billing = new Billing(this.params);
  static get billing(): Billing {
    return new Resources().billing;
  }

  public notifications: Notifications = new Notifications(this.params);
  static get notifications(): Notifications {
    return new Resources().notifications;
  }

  public tags: Tags = new Tags(this.params);
  static get tags(): Tags {
    return new Resources().tags;
  }

  public paymentMethods: PaymentMethods = new PaymentMethods(this.params);
  static get paymentMethods(): PaymentMethods {
    return new Resources().paymentMethods;
  }

  public plan: Plan = new Plan(this.params);
  static get plan(): Plan {
    return new Resources().plan;
  }

  public paymentHistory: PaymentHistory = new PaymentHistory(this.params);
  static get paymentHistory(): PaymentHistory {
    return new Resources().paymentHistory;
  }

  public integration: Integration = new Integration(this.params);
  static get integration(): Integration {
    return new Resources().integration;
  }

  public template: Template = new Template(this.params);
  static get template(): Template {
    return new Resources().template;
  }

  public accessManagement: Access = new Access(this.params);
  static get accessManagement(): Access {
    return new Resources().accessManagement;
  }

  public run: Run = new Run(this.params);
  static get run(): Run {
    return new Resources().run;
  }

  public serviceAuthorization: ServiceAuthorization = new ServiceAuthorization(this.params);
  static get serviceAuthorization(): ServiceAuthorization {
    return new Resources().serviceAuthorization;
  }

  public profiles: Profile = new Profile(this.params);
  static get profiles(): Profile {
    return new Resources().profiles;
  }

  public tagocores: TagoCores = new TagoCores(this.params);
  static get tagocores(): TagoCores {
    return new Resources().tagocores;
  }

  public secrets: Secrets = new Secrets(this.params);
  static get secrets(): Secrets {
    return new Resources().secrets;
  }

  public sql: SQL = new SQL(this.params);
  static get sql(): SQL {
    return new Resources().sql;
  }

  public entities: Entities = new Entities(this.params);
  static get entities(): Entities {
    return new Resources().entities;
  }
}

export default Resources;
