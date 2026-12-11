export function resolveAuthenticatedRedirectPath(token: { role?: string; isApproved?: boolean }): string {
  const role = token.role;
  const isApproved = token.isApproved ?? true;
  if (role === "MEMBER" && !isApproved) {
    return "/pending-approval";
  }
  if (role === "SUPER_ADMIN" || role === "ADMIN" || role === "MANAGER") {
    return "/admin";
  }
  return "/member/dashboard";
}
