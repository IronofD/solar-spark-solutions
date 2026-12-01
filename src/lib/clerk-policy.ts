export function canAssignFirstAdmin(input: {
  allowedEmail: string;
  verifiedEmails: string[];
  existingAdminUserId: string | null;
  requestingUserId: string;
}): boolean {
  const allowed = input.allowedEmail.trim().toLowerCase();
  const verified = input.verifiedEmails.some((email) => email.trim().toLowerCase() === allowed);
  const adminSlotAvailable = input.existingAdminUserId === null || input.existingAdminUserId === input.requestingUserId;
  return allowed.length > 0 && verified && adminSlotAvailable;
}