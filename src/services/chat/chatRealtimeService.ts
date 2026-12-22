import {
  HubConnection,
  HubConnectionBuilder,
  HttpTransportType,
  LogLevel,
} from "@microsoft/signalr";
import Constants from "expo-constants";

const apiUrl = String(Constants.expoConfig?.extra?.API_URL ?? "").replace(
  /\/$/,
  "",
);

const INITIAL_RECONNECT_DELAYS = [1000, 2000, 5000, 10000, 30000] as const;

export const notificationsHubUrl = `${apiUrl}/hubs/notifications`;

export const shouldSuspendNotificationsHub = (
  platform: string,
  appState: string,
) => platform === "ios" && appState !== "active";

export const shouldRefreshCurrentPlanOnResume = (nextAppState: string) =>
  nextAppState === "active";

export const getChatReconnectDelay = (attempt: number): number => {
  const safeAttempt = Math.max(0, Math.floor(attempt));
  return INITIAL_RECONNECT_DELAYS[
    Math.min(safeAttempt, INITIAL_RECONNECT_DELAYS.length - 1)
  ];
};

export const shouldAttemptChatConnection = ({
  online,
  platform,
  appState,
}: {
  online: boolean;
  platform: string;
  appState: string;
}): boolean => online && !shouldSuspendNotificationsHub(platform, appState);

/** The server refused the access token, so a retry needs a new one. */
export const isRealtimeUnauthorized = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) return false;
  const { statusCode, message } = error as {
    statusCode?: unknown;
    message?: unknown;
  };
  return (
    statusCode === 401 ||
    (typeof message === "string" && /status code '?401\b/i.test(message))
  );
};

/**
 * WebSocket first, long polling when it cannot be opened. A proxy that does
 * not pass the WebSocket upgrade on makes the hub answer 400, and with
 * WebSocket as the only choice the chat never went live.
 *
 * The token comes from `accessTokenFactory`, so reconnects use the latest one.
 * SignalR's own log stays off: it reports a normal fallback as an error, and
 * the provider already logs every change of state.
 */
export const createChatRealtimeConnection = (
  accessTokenFactory: () => Promise<string>,
): HubConnection =>
  new HubConnectionBuilder()
    .withUrl(notificationsHubUrl, {
      accessTokenFactory,
      transport: HttpTransportType.WebSockets | HttpTransportType.LongPolling,
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
    .configureLogging(LogLevel.None)
    .build();
