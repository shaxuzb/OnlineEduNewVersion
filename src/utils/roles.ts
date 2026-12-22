/**
 * Roles that answer students in the app. This only picks the screens to show:
 * the server checks the rights on every request.
 */
export const isAdminRole = (role?: string | null): boolean =>
  /^(super[\s_-]?)?admin(istrator)?$/i.test(role?.trim() ?? "");
