import { createServerFn } from "@tanstack/react-start";
import { migrateLegacyRecords } from "./migration.server";

export const runLegacyMigration = createServerFn({ method: "POST" }).handler(async () =>
  migrateLegacyRecords(),
);