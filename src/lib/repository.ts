import "server-only";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { seedProperties } from "@/lib/seed";
import { seedEngineers } from "@/lib/seed-engineers";
import type { Engineer, EngineerProject, Property, ViewingRequest } from "@/lib/domain";

export interface PropertyRepository {
  listProperties(): Promise<Property[]>;
  getProperty(id: string): Promise<Property | null>;
  createViewingRequest(input: Omit<ViewingRequest, "id" | "created_at">): Promise<ViewingRequest>;
  listViewingRequests(): Promise<ViewingRequest[]>;
  updateViewingRequestStatus(id: string, status: ViewingRequest["status"]): Promise<ViewingRequest | null>;
}
export interface EngineerRepository { listEngineers(): Promise<Engineer[]>; getEngineer(id: string): Promise<Engineer | null>; }

const memoryState = globalThis as typeof globalThis & { __hovaProperties?: Property[]; __hovaRequests?: ViewingRequest[]; __hovaEngineers?: Engineer[] };
function memoryRepository(): PropertyRepository {
  memoryState.__hovaProperties ??= structuredClone(seedProperties); memoryState.__hovaRequests ??= [];
  return { async listProperties() { return structuredClone(memoryState.__hovaProperties ?? []); }, async getProperty(id) { return structuredClone((memoryState.__hovaProperties ?? []).find((p) => p.id === id) ?? null); },
    async createViewingRequest(input) { const rows = memoryState.__hovaRequests ?? []; const existing = rows.find((row) => row.idempotency_key === input.idempotency_key); if (existing) return structuredClone(existing); const property = (memoryState.__hovaProperties ?? []).find((p) => p.id === input.property_id); if (!property || property.status !== "available") throw new Error("PROPERTY_UNAVAILABLE"); const record: ViewingRequest = { ...input, id: randomUUID(), created_at: new Date().toISOString() }; rows.push(record); return structuredClone(record); },
    async listViewingRequests() { return structuredClone(memoryState.__hovaRequests ?? []); }, async updateViewingRequestStatus(id, status) { const record = (memoryState.__hovaRequests ?? []).find((row) => row.id === id); if (!record) return null; record.status = status; return structuredClone(record); } };
}
function supabaseRepository(client: SupabaseClient): PropertyRepository { return {
  async listProperties() { const { data, error, count } = await client.from("properties").select("*", { count: "exact" }).order("price_usd"); if (error) throw new Error(`Could not load properties from Supabase: ${error.message}`); console.info("HOVA Supabase properties loaded", { repository: "supabase", rowCount: count, returnedRows: data?.length ?? 0 }); return (data ?? []) as Property[]; },
  async getProperty(id) { const { data, error } = await client.from("properties").select("*").eq("id", id).maybeSingle(); if (error) throw new Error(`Could not load property: ${error.message}`); return (data as Property | null) ?? null; },
  async createViewingRequest(input) { const { data, error } = await client.from("viewing_requests").upsert(input, { onConflict: "idempotency_key", ignoreDuplicates: false }).select("*").single(); if (error) throw new Error(error.code === "23503" ? "PROPERTY_UNAVAILABLE" : `Could not create request: ${error.message}`); return data as ViewingRequest; },
  async listViewingRequests() { const { data, error } = await client.from("viewing_requests").select("*").order("created_at", { ascending: false }); if (error) throw new Error(`Could not load viewing requests: ${error.message}`); return (data ?? []) as ViewingRequest[]; },
  async updateViewingRequestStatus(id, status) { const { data, error } = await client.from("viewing_requests").update({ status }).eq("id", id).select("*").maybeSingle(); if (error) throw new Error(`Could not update request: ${error.message}`); return (data as ViewingRequest | null) ?? null; },
}; }
function mapEngineer(row: Omit<Engineer, "projects">, projects: EngineerProject[]): Engineer { return { ...row, projects }; }
function memoryEngineerRepository(): EngineerRepository { memoryState.__hovaEngineers ??= structuredClone(seedEngineers); return { async listEngineers() { return structuredClone(memoryState.__hovaEngineers ?? []); }, async getEngineer(id) { return structuredClone((memoryState.__hovaEngineers ?? []).find((e) => e.id === id) ?? null); } }; }
function supabaseEngineerRepository(client: SupabaseClient): EngineerRepository { return {
  async listEngineers() { const [{ data, error }, { data: projects, error: projectError }] = await Promise.all([client.from("engineers").select("*").order("rating", { ascending: false }), client.from("engineer_projects").select("*").order("year", { ascending: false })]); if (error || projectError) throw new Error(`Could not load engineers: ${error?.message ?? projectError?.message}`); return ((data ?? []) as Omit<Engineer, "projects">[]).map((row) => mapEngineer(row, ((projects ?? []) as EngineerProject[]).filter((p) => p.engineer_id === row.id))); },
  async getEngineer(id) { const [{ data, error }, { data: projects, error: projectError }] = await Promise.all([client.from("engineers").select("*").eq("id", id).maybeSingle(), client.from("engineer_projects").select("*").eq("engineer_id", id).order("year", { ascending: false })]); if (error || projectError) throw new Error(`Could not load engineer: ${error?.message ?? projectError?.message}`); return data ? mapEngineer(data as Omit<Engineer, "projects">, (projects ?? []) as EngineerProject[]) : null; },
}; }
function assertServerSupabaseCredential(key: string): void { if (key.startsWith("sb_publishable_")) throw new Error("Invalid SUPABASE_SERVICE_ROLE_KEY: the configured value is a publishable key. With row-level security enabled, it cannot read these properties. Replace it with a Supabase project secret key (sb_secret_...) or a legacy service_role JWT. No credential values are logged."); if (key.startsWith("sb_secret_")) return; try { const parts = key.split("."); if (parts.length === 3 && (JSON.parse(Buffer.from(parts[1]!, "base64url").toString("utf8")) as { role?: unknown }).role === "service_role") return; } catch { /* safe validation */ } throw new Error("Invalid SUPABASE_SERVICE_ROLE_KEY: expected a Supabase secret key or legacy service_role JWT. No credential values are logged."); }
let cached: PropertyRepository | undefined; let cachedEngineers: EngineerRepository | undefined;
function supabaseClient() { if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null; assertServerSupabaseCredential(env.SUPABASE_SERVICE_ROLE_KEY); return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } }); }
export function getRepository(): PropertyRepository { if (cached) return cached; const client = supabaseClient(); cached = client ? supabaseRepository(client) : memoryRepository(); return cached; }
export function getEngineerRepository(): EngineerRepository { if (cachedEngineers) return cachedEngineers; const client = supabaseClient(); cachedEngineers = client ? supabaseEngineerRepository(client) : memoryEngineerRepository(); return cachedEngineers; }
