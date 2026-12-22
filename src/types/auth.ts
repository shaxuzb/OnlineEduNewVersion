export interface AuthUserData {
  id: number;
  userName: string;
  phoneNumber: string;
  organizationId: number;
  organizationName: string;
  fullName: string;
  role: string;
  roleId: number;
  state: string;
  stateId: number;
  isParent: boolean;
  modules: number[];
  permissions: string[];
}

export interface AuthToken {
  token: string;
  refreshToken: string;
  user: AuthUserData;
}
