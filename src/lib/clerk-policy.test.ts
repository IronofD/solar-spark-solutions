import { canAssignFirstAdmin } from "./clerk-policy";

const allowedEmail = "javasolarsolution@gmail.com";

function assertEqual(actual: boolean, expected: boolean, name: string) {
  if (actual !== expected) throw new Error(`${name} failed: expected ${expected}, received ${actual}`);
}

assertEqual(canAssignFirstAdmin({
  allowedEmail,
  verifiedEmails: [allowedEmail],
  existingAdminUserId: null,
  requestingUserId: "clerk_owner_1",
}), true, "approved verified email receives admin role");
assertEqual(canAssignFirstAdmin({
  allowedEmail,
  verifiedEmails: ["visitor@example.com"],
  existingAdminUserId: null,
  requestingUserId: "clerk_visitor_2",
}), false, "other email cannot receive admin role");
assertEqual(canAssignFirstAdmin({
  allowedEmail,
  verifiedEmails: [],
  existingAdminUserId: null,
  requestingUserId: "clerk_unverified_3",
}), false, "unverified email cannot receive admin role");
assertEqual(canAssignFirstAdmin({
  allowedEmail,
  verifiedEmails: [allowedEmail],
  existingAdminUserId: "clerk_existing_admin",
  requestingUserId: "clerk_owner_1",
}), false, "another existing admin cannot be replaced");