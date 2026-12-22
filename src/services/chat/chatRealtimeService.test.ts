/// <reference types="jest" />

import {
  HttpTransportType,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import {
  createChatRealtimeConnection,
  getChatReconnectDelay,
  isRealtimeUnauthorized,
  notificationsHubUrl,
  shouldAttemptChatConnection,
  shouldRefreshCurrentPlanOnResume,
  shouldSuspendNotificationsHub,
} from "./chatRealtimeService";

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: { expoConfig: { extra: { API_URL: "https://api.test/" } } },
}));

describe("chat realtime connection policy", () => {
  it("falls back to long polling and keeps the token out of the URL", () => {
    const withUrl = jest.spyOn(HubConnectionBuilder.prototype, "withUrl");
    const logging = jest.spyOn(
      HubConnectionBuilder.prototype,
      "configureLogging",
    );
    const getToken = async () => "token";

    createChatRealtimeConnection(getToken);

    // Negotiation must stay on: without it SignalR cannot change transport.
    expect(withUrl).toHaveBeenCalledWith(notificationsHubUrl, {
      accessTokenFactory: getToken,
      transport: HttpTransportType.WebSockets | HttpTransportType.LongPolling,
    });
    expect(logging).toHaveBeenCalledWith(LogLevel.None);
    withUrl.mockRestore();
    logging.mockRestore();
  });

  it("recognises a refused token, and nothing else, as unauthorized", () => {
    expect(isRealtimeUnauthorized({ statusCode: 401 })).toBe(true);
    expect(
      isRealtimeUnauthorized(
        new Error(
          "Failed to complete negotiation with the server: Error: : Status code '401'",
        ),
      ),
    ).toBe(true);
    expect(isRealtimeUnauthorized(new Error("Status code '502'"))).toBe(false);
    expect(isRealtimeUnauthorized(new Error("Network request failed"))).toBe(
      false,
    );
    expect(isRealtimeUnauthorized(undefined)).toBe(false);
  });

  it("suspends the hub on iOS outside the active app state", () => {
    expect(shouldSuspendNotificationsHub("ios", "active")).toBe(false);
    expect(shouldSuspendNotificationsHub("ios", "inactive")).toBe(true);
    expect(shouldSuspendNotificationsHub("ios", "background")).toBe(true);
    expect(shouldSuspendNotificationsHub("android", "background")).toBe(false);
  });

  it("refreshes the current plan when the app becomes active", () => {
    expect(shouldRefreshCurrentPlanOnResume("active")).toBe(true);
    expect(shouldRefreshCurrentPlanOnResume("inactive")).toBe(false);
    expect(shouldRefreshCurrentPlanOnResume("background")).toBe(false);
  });

  it("uses bounded backoff for initial connection failures", () => {
    expect([0, 1, 2, 3, 4, 5, 20].map(getChatReconnectDelay)).toEqual([
      1000, 2000, 5000, 10000, 30000, 30000, 30000,
    ]);
  });

  it("does not attempt a connection while known offline", () => {
    expect(
      shouldAttemptChatConnection({
        online: false,
        platform: "android",
        appState: "active",
      }),
    ).toBe(false);
  });

  it("keeps the existing iOS background suspension rule", () => {
    expect(
      shouldAttemptChatConnection({
        online: true,
        platform: "ios",
        appState: "background",
      }),
    ).toBe(false);
    expect(
      shouldAttemptChatConnection({
        online: true,
        platform: "ios",
        appState: "active",
      }),
    ).toBe(true);
  });
});
