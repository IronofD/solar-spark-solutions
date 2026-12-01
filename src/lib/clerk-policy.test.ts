import { describe, expect, it } from "bun:test";
import { canAssignFirstAdmin } from "./clerk-policy";

const allowedEmail = "javasolarsolution@gmail.com";

describe("first admin assignment", () => {
  it("allows only the configured verified email to claim the admin role", () => {
    expect(canAssignFirstAdmin({
      allowedEmail,
      verifiedEmails: [allowedEmail],
      existingAdminUserId: null,
      requestingUserId: "clerk_owner_1",
    })).toBe(true);
    expect(canAssignFirstAdmin({
      allowedEmail,
      verifiedEmails: ["visitor@example.com"],
      existingAdminUserId: null,
      requestingUserId: "clerk_visitor_2",
    })).toBe(false);
    expect(canAssignFirstAdmin({
      allowedEmail,
      verifiedEmails: [],
      existingAdminUserId: null,
      requestingUserId: "clerk_unverified_3",
    })).toBe(false);
  });

  it("does not replace another existing admin", () => {
    expect(canAssignFirstAdmin({
      allowedEmail,
      verifiedEmails: [allowedEmail],
      existingAdminUserId: "clerk_existing_admin",
      requestingUserId: "clerk_owner_1",
    })).toBe(false);
  });
});