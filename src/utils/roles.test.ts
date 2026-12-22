/// <reference types="jest" />

import { isAdminRole } from "./roles";

it.each(["superadmin", "SuperAdmin", "Super Admin", "admin", "Administrator"])(
  "%s answers students",
  (role) => expect(isAdminRole(role)).toBe(true),
);

it.each(["student", "user", "teacher", "", null, undefined])(
  "%s sees the student's chat",
  (role) => expect(isAdminRole(role)).toBe(false),
);
