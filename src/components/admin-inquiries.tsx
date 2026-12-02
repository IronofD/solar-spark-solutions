import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, CheckCircle2, CircleHelp, Clock3, Mail, MapPin, Phone, Search } from "lucide-react";
import { listAdminInquiries } from "@/lib/inquiries.functions";

type Inquiry = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  location: string | null;
  service_type: string | null;
  monthly_bill: string | null;
  message: string | null;
  created_at: string;
  external_sync_status: string;
  external_sync_attempts: number;
  external_synced_at: string | null;
  external_sync_error: string | null;
  stored_in_turso: boolean;
};

const DATE_RANGES = [
  { value: "all", label: "All time" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

export function AdminInquiries() {
  const listInquiries = useServerFn(listAdminInquiries);
  const [service, setService] = useState("all");
  const [location, setLocation] = useState("");
  const [range, setRange] = useState("all");
  const [syncStatus, setSyncStatus] = useState("all");

  const { data: inquiries = [], isLoading, error } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => (await listInquiries()) as Inquiry[],
  });

  const filtered = useMemo(() => {
    const q = location.trim().toLowerCase();
    const cutoff = range === "all" ? null : Date.now() - Number(range) * 86400000;
    return inquiries.filter((inquiry) => {
      if (service !== "all" && (inquiry.service_type ?? "") !== service) return false;
      if (q && !(inquiry.location ?? "").toLowerCase().includes(q)) return false;
      if (cutoff && new Date(inquiry.created_at).getTime() < cutoff) return false;
      if (syncStatus !== "all" && (inquiry.external_sync_status ?? "unknown") !== syncStatus) return false;
      return true;
    });
  }, [inquiries, service, location, range, syncStatus]);

  const legacySyncStatus = (status: string) => {
    if (status === "synced") return "External copy delivered before migration";
    if (status === "pending") return "External copy pending before migration";
    if (status === "failed") return "External copy failed before migration";
    return "Previous external delivery status unknown";
  };

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Customer Inquiries</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isLoading ? "Loading…" : `${filtered.length} of ${inquiries.length} inquiries`}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <label htmlFor="f-service" className="text-sm font-medium">Service type</label>
          <select id="f-service" value={service} onChange={(e) => setService(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm">
            <option value="all">All services</option>
            <option value="Residential Solar">Residential Solar</option>
            <option value="Commercial Solar">Commercial Solar</option>
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="f-location" className="text-sm font-medium">Location</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input id="f-location" value={location} maxLength={100} onChange={(e) => setLocation(e.target.value)} placeholder="Search location" className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-4 text-sm" />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="f-range" className="text-sm font-medium">Date</label>
          <select id="f-range" value={range} onChange={(e) => setRange(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm">
            {DATE_RANGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="f-sync" className="text-sm font-medium">Previous external delivery</label>
          <select id="f-sync" value={syncStatus} onChange={(e) => setSyncStatus(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm">
            <option value="all">All previous statuses</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="synced">Delivered</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>
      </div>

      {!isLoading && !error && <p className="mt-4 text-sm text-muted-foreground">{inquiries.filter((inquiry) => inquiry.stored_in_turso).length} stored in Turso · {inquiries.filter((inquiry) => !inquiry.stored_in_turso).length} still in the existing database. Previous external delivery details are shown for history only.</p>}
      {error && <p className="mt-4 rounded-xl bg-muted px-4 py-3 text-sm text-destructive">Couldn’t load inquiries: {(error as Error).message}</p>}

      <div className="mt-6 space-y-4">
        {!isLoading && filtered.length === 0 && <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No inquiries match these filters.</p>}
        {filtered.map((inquiry) => (
          <article key={inquiry.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-foreground">{inquiry.name}</h3>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {inquiry.phone && <a href={`tel:${inquiry.phone}`} className="inline-flex items-center gap-1 hover:text-accent"><Phone className="size-3" /> {inquiry.phone}</a>}
                  {inquiry.email && <a href={`mailto:${inquiry.email}`} className="inline-flex items-center gap-1 hover:text-accent"><Mail className="size-3" /> {inquiry.email}</a>}
                  {inquiry.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3" /> {inquiry.location}</span>}
                </div>
              </div>
              <time dateTime={inquiry.created_at} className="text-xs text-muted-foreground">{new Date(inquiry.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</time>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {inquiry.service_type && <span className="rounded-full bg-navy/10 px-3 py-1 text-xs font-semibold text-foreground">{inquiry.service_type}</span>}
              {inquiry.monthly_bill && <span className="rounded-full bg-sun/15 px-3 py-1 text-xs font-semibold text-foreground">Bill: {inquiry.monthly_bill}</span>}
            </div>

            {inquiry.message && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{inquiry.message}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-sm">
              <CheckCircle2 className="size-4 shrink-0 text-accent" />
              <span className="font-medium text-foreground">{inquiry.stored_in_turso ? "Stored in Turso" : "Still in the existing database"}</span>
              {inquiry.external_sync_status === "failed" ? <AlertCircle className="ml-2 size-4 text-destructive" /> : inquiry.external_sync_status === "pending" ? <Clock3 className="ml-2 size-4 text-muted-foreground" /> : inquiry.external_sync_status === "unknown" ? <CircleHelp className="ml-2 size-4 text-muted-foreground" /> : null}
              <span className="text-xs text-muted-foreground">{legacySyncStatus(inquiry.external_sync_status ?? "unknown")}</span>
              {inquiry.external_sync_error && <span className="w-full break-words text-xs text-muted-foreground">Last external delivery error: {inquiry.external_sync_error}</span>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}