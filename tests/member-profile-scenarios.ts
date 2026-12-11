import type { ProfileScenario } from "./member-profile-harness";

export const profileScenarios: ProfileScenario[] = [];
for (const [route, method] of [
    ["detail", "GET"], ["detail", "PUT"], ["detail", "DELETE"],
    ["me", "GET"], ["me", "PUT"], ["approve", "POST"],
] as const) {
    for (const role of [null, "MEMBER", "MANAGER", "ADMIN", "SUPER_ADMIN", "OTHER"]) {
        profileScenarios.push({ route, method, role });
    }
    profileScenarios.push({ route, method, missing: true });
}
for (const role of ["MEMBER", "ADMIN"]) {
    for (const body of [null, { name: "A" }, { name: "Updated", phone: "9876543210", dateOfBirth: "2000-01-01", photo: "image", membershipType: "LIFETIME" }, { name: "", phone: "", dateOfBirth: "", aadharNumber: "123", isApproved: true }]) {
        profileScenarios.push({ route: "detail", method: "PUT", role, body });
    }
    profileScenarios.push({ route: "detail", method: "PUT", role, malformed: true });
}
for (const body of [null, {}, { image: "invalid" }, { image: "" }, { image: " https://example.com/photo.png ", name: "Ignored", phone: "Ignored" }]) {
    profileScenarios.push({ route: "me", method: "PUT", body });
}
profileScenarios.push({ route: "me", method: "PUT", malformed: true });
for (const caller of [null, { role: "MEMBER", isActive: true }, { role: "ADMIN", isActive: false }]) {
    profileScenarios.push({ route: "approve", method: "POST", caller, malformed: true });
}
for (const action of ["approve", "reject", "invalid"]) {
    for (const emailSent of [true, false]) profileScenarios.push({ route: "approve", method: "POST", body: { action }, emailSent });
}
profileScenarios.push({ route: "approve", method: "POST", body: { action: "reject", reason: "Custom reason" } });
profileScenarios.push({ route: "approve", method: "POST", body: null });
profileScenarios.push({ route: "approve", method: "POST", malformed: true });
for (const permanent of ["true", "false", "1"]) {
    for (const protectedRole of ["MEMBER", "ADMIN", "SUPER_ADMIN"]) profileScenarios.push({ route: "detail", method: "DELETE", permanent, protectedRole });
}
for (const failure of ["member.findFirst", "member.update", "user.update", "transaction"]) {
    profileScenarios.push({ route: "me", method: "PUT", body: { image: "" }, failure });
}
for (const failure of ["member.findUnique", "member.update", "transaction"]) {
    profileScenarios.push({ route: "detail", method: "PUT", body: { name: "Updated" }, failure });
}
profileScenarios.push({ route: "approve", method: "POST", body: { action: "approve" }, failure: "approvedEmail" });
profileScenarios.push({ route: "approve", method: "POST", body: { action: "reject" }, failure: "user.update" });
