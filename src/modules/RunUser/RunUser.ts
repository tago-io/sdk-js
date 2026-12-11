import type { GenericID, GenericToken } from "../../common/common.types.ts";
import TagoIOModule, { type doRequestParams, type GenericModuleParams } from "../../common/TagoIOModule.ts";
import type { Regions, RegionsObj } from "../../regions.ts";
import type { OTPType } from "../Resources/account.types.ts";
import type { NotificationInfo, NotificationQuery } from "../Resources/notifications.types.ts";
import dateParser from "../Utils/dateParser.ts";
import type {
  RunUserCreate,
  RunUserCreateInfo,
  RunUserCredentials,
  RunUserInfo,
  RunUserLogin,
  RunUserLoginResponse,
  RunUserPasskey,
} from "./runUser.types.ts";
import SDB from "./SDB.ts";

/**
 * End-user runtime context for TagoIO Run applications
 *
 * This class provides functionality for managing end-users in TagoIO Run applications,
 * including user authentication, profile management, and user-specific data operations.
 * Used primarily in customer-facing applications built with TagoIO Run.
 *
 * @example User authentication
 * ```ts
 * import { RunUser } from "@tago-io/sdk";
 *
 * const runUser = new RunUser({ token: "your-run-token" });
 *
 * // User login
 * const loginResult = await runUser.login({
 *   email: "user@example.com",
 *   password: "userpassword"
 * });
 *
 * // Get user info
 * const userInfo = await runUser.info();
 * ```
 *
 * @example User management
 * ```ts
 * // Create a new user
 * const newUser = await runUser.create({
 *   email: "newuser@example.com",
 *   password: "securepassword",
 *   name: "New User"
 * });
 *
 * // Access user-specific database
 * const sdb = runUser.sdb;
 * await sdb.set("user_preference", "dark_mode");
 * ```
 */
class RunUser extends TagoIOModule<GenericModuleParams> {
  /**
   * Get Run user info
   * @param tagoIORunURL TagoIO Run url without http
   */
  public async info(tagoIORunURL: string): Promise<RunUserInfo> {
    let result = await this.doRequest<RunUserInfo>({
      path: `/run/${tagoIORunURL}/info`,
      method: "GET",
    });

    result = dateParser(result, ["created_at"]);

    return result;
  }

  /**
   * Create new TagoIO Run User (Anonymous)
   * @param tagoIORunURL TagoIO Run url without http
   * @param newUserObj New user data
   * @param region TagoIO Region Server [default usa-1]
   */
  public static async create(
    tagoIORunURL: string,
    newUserObj: RunUserCreateInfo,
    region?: Regions | RegionsObj
  ): Promise<RunUserCreate> {
    const params: doRequestParams = {
      path: `/run/${tagoIORunURL}/signup`,
      method: "POST",
      body: newUserObj,
    };

    const result = await TagoIOModule.doRequestAnonymous<RunUserCreate>(params, region);

    return result;
  }

  /**
   * Edit Run user info
   * @param tagoIORunURL TagoIO Run url without http
   * @param userChangesObj Data to change in user
   */
  public async edit(tagoIORunURL: string, userChangesObj: Partial<RunUserInfo>): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/info`,
      method: "PUT",
      body: userChangesObj,
    });

    return result;
  }

  /**
   * Delete Run user info
   * @param tagoIORunURL TagoIO Run url without http
   */
  public async delete(tagoIORunURL: string): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/delete`,
      method: "DELETE",
    });

    return result;
  }

  /**
   * Login at TagoIO Run as user (Anonymous)
   *
   * A user flagged with `force_password_change` is rejected (HTTP 400) with a JSON string
   * `{ code: "force_password_change", message, token }`. Parse it and use the 15-minute `token`
   * with `passwordChange`.
   * @param tagoIORunURL TagoIO Run url without http
   * @param credentialsObj Run user credentials
   * @param region TagoIO Region Server [default usa-1]
   *
   * @example
   * ```ts
   * try {
   *   await RunUser.login("myapp.tago.run", { email: "user@example.com", password: "temporary" });
   * } catch (error) {
   *   const { code, token } = JSON.parse(error as string);
   *   if (code === "force_password_change") {
   *     await new RunUser({ token }).passwordChange("myapp.tago.run", "new-password");
   *   }
   * }
   * ```
   */
  public static async login(
    tagoIORunURL: string,
    credentialsObj: RunUserLogin,
    region?: Regions | RegionsObj
  ): Promise<RunUserLoginResponse> {
    const params: doRequestParams = {
      path: `/run/${tagoIORunURL}/login`,
      method: "POST",
      body: credentialsObj,
    };

    let result = await TagoIOModule.doRequestAnonymous<RunUserLoginResponse>(params, region);

    result = dateParser(result, ["expire_date"]);

    return result;
  }

  /**
   * Confirm User on TagoIO Run (Anonymous)
   * @param tagoIORunURL TagoIO Run url without http
   * @param token TagoIO Run user token
   * @param region TagoIO Region Server [default usa-1]
   */
  public static async confirmUser(
    tagoIORunURL: string,
    token: GenericToken,
    region?: Regions | RegionsObj
  ): Promise<string> {
    const params: doRequestParams = {
      path: `/run/${tagoIORunURL}/confirm/${token}`,
      method: "GET",
    };

    const result = await TagoIOModule.doRequestAnonymous<string>(params, region);

    return result;
  }

  /**
   * Sends a password recover e-mail
   * @param tagoIORunURL TagoIO Run url without http
   * @param email Run user email to recover the password
   * @param region TagoIO Region Server [default usa-1]
   */
  public static async passwordRecover(
    tagoIORunURL: string,
    email: string,
    region?: Regions | RegionsObj
  ): Promise<string> {
    const params: doRequestParams = {
      path: `/run/${tagoIORunURL}/passwordreset/${email}`,
      method: "GET",
    };

    const result = await TagoIOModule.doRequestAnonymous<string>(params, region);

    return result;
  }

  /**
   * Change password using token of the password recover.
   * Also accepts the 15-minute token from a `force_password_change` login rejection.
   * @param tagoIORunURL TagoIO Run url without http
   * @param password New password
   */
  public async passwordChange(tagoIORunURL: string, password: string): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/passwordreset`,
      method: "POST",
      body: {
        password,
      },
    });

    return result;
  }

  /**
   * List notifications.
   * @param tagoIORunURL TagoIO Run url without http
   */
  public async notificationList(tagoIORunURL: string, queryObj?: NotificationQuery): Promise<NotificationInfo[]> {
    let result = await this.doRequest<NotificationInfo[]>({
      path: `/run/${tagoIORunURL}/notification`,
      method: "GET",
      params: queryObj,
    });
    result = result.map((data) => dateParser(data, ["created_at"]));

    return result;
  }

  /**
   * Mark notification as read
   * @param tagoIORunURL TagoIO Run url without http
   * @param notificationIDs array of notification ids or a single id
   */
  public async notificationMarkRead(tagoIORunURL: string, notificationIDs: GenericID | GenericID[]): Promise<string> {
    const normalizedIDs = Array.isArray(notificationIDs) ? notificationIDs : [notificationIDs];

    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/notification`,
      method: "PUT",
      body: {
        notification_ids: normalizedIDs,
        read: true,
      },
    });

    return result;
  }

  /**
   * Mark notification as unread
   * @param tagoIORunURL TagoIO Run url without http
   * @param notificationIDs array of notification ids or a single id
   */
  public async notificationMarkUnread(tagoIORunURL: string, notificationIDs: GenericID | GenericID[]): Promise<string> {
    const normalizedIDs = Array.isArray(notificationIDs) ? notificationIDs : [notificationIDs];

    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/notification`,
      method: "PUT",
      body: {
        notification_ids: normalizedIDs,
        read: false,
      },
    });

    return result;
  }

  /**
   * Mark all notifications as read
   * @param tagoIORunURL TagoIO Run url without http
   */
  public async notificationMarkAllRead(tagoIORunURL: string): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/notification/markallread`,
      method: "PUT",
    });

    return result;
  }
  /**
   * Trigger notification button
   * @param tagoIORunURL TagoIO Run url without http
   * @param notificationID TagoIO Run notification id
   * @param buttonID Notification button id
   */
  public async notificationButton(tagoIORunURL: string, notificationID: GenericID, buttonID: GenericID): Promise<any> {
    const result = await this.doRequest<any>({
      path: `/run/${tagoIORunURL}/notification/${notificationID}/${buttonID}`,
      method: "PUT",
    });

    return result;
  }

  /**
   * Delete notification
   * @param tagoIORunURL TagoIO Run url without http
   * @param notificationID TagoIO Run notification id
   */
  public async notificationDelete(tagoIORunURL: string, notificationID: GenericID): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/notification/${notificationID}`,
      method: "DELETE",
    });

    return result;
  }

  /**
   * Request the PIN Code for a given OTP Type.
   * @param credentials Credentials
   * @param typeOTP authenticator, sms or email
   */
  public static async requestLoginPINCode(
    tagoIORunURL: string,
    credentials: RunUserCredentials,
    typeOTP: OTPType,
    region?: Regions | RegionsObj
  ): Promise<string> {
    const result = await RunUser.doRequestAnonymous<string>(
      {
        path: `/run/${tagoIORunURL}/login/otp`,
        method: "POST",
        body: { ...credentials, otp_type: typeOTP },
      },
      region
    );

    return result;
  }

  /**
   * Enable OTP for a given OTP Type.
   * You will be requested to confirm the operation with a pin code.
   * @param credentials Credentials
   * @param typeOTP authenticator, sms or email
   */
  public async enableOTP(tagoIORunURL: string, credentials: RunUserCredentials, typeOTP: OTPType): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/otp/${typeOTP}/enable`,
      method: "POST",
      body: credentials,
    });

    return result;
  }

  /**
   * Disable OTP for a given OTP Type
   * @param credentials Credentials
   * @param typeOTP authenticator, sms or email
   * @param pinCode current pin code of the second factor being disabled. Current servers require it; older servers
   * ignore it.
   */
  public async disableOTP(
    tagoIORunURL: string,
    credentials: RunUserCredentials,
    typeOTP: OTPType,
    pinCode?: string
  ): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/otp/${typeOTP}/disable`,
      method: "POST",
      body: { ...credentials, pin_code: pinCode },
    });

    return result;
  }

  /**
   * Confirm OTP enabling process for a given OTP Type
   * @param typeOTP authenticator, sms or email
   */
  public async confirmOTP(tagoIORunURL: string, pinCode: string, typeOTP: OTPType): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/otp/${typeOTP}/confirm`,
      method: "POST",
      body: {
        pin_code: pinCode,
      },
    });

    return result;
  }

  /**
   * List the user's passkeys on every address of the TagoRUN.
   * Passkeys are created and used for sign-in in the TagoRUN portal itself; the SDK only lists, renames and removes
   * them. The request fails when passkeys are off on the TagoRUN.
   * @param tagoIORunURL TagoRUN address without http
   */
  public async passkeyList(tagoIORunURL: string): Promise<RunUserPasskey[]> {
    let result = await this.doRequest<RunUserPasskey[]>({
      path: `/run/${tagoIORunURL}/passkeys`,
      method: "GET",
    });
    result = result.map((data) => dateParser(data, ["created_at", "last_used_at"]));

    return result;
  }

  /**
   * Rename a passkey of the user.
   * Passkeys are created and used for sign-in in the TagoRUN portal itself.
   * @param tagoIORunURL TagoRUN address without http
   * @param passkeyID Passkey id
   * @param name New name, up to 100 characters. An empty string clears it.
   */
  public async passkeyRename(tagoIORunURL: string, passkeyID: GenericID, name: string): Promise<RunUserPasskey> {
    const result = await this.doRequest<RunUserPasskey>({
      path: `/run/${tagoIORunURL}/passkeys/${passkeyID}`,
      method: "PUT",
      body: { name },
    });

    return dateParser(result, ["created_at", "last_used_at"]);
  }

  /**
   * Remove a passkey of the user. The user's password confirms the removal.
   * Passkeys are created and used for sign-in in the TagoRUN portal itself.
   * @param tagoIORunURL TagoRUN address without http
   * @param passkeyID Passkey id
   * @param password Password of the user
   */
  public async passkeyDelete(tagoIORunURL: string, passkeyID: GenericID, password: string): Promise<string> {
    const result = await this.doRequest<string>({
      path: `/run/${tagoIORunURL}/passkeys/${passkeyID}`,
      method: "DELETE",
      body: { password },
    });

    return result;
  }

  public SDB: SDB = new SDB(this.params);
}

export default RunUser;
