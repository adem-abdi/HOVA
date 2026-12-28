import "server-only";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { seedProperties } from "@/lib/seed";
import type { Property, ViewingRequest } from "@/lib/domain";

export interface PropertyRepository {
  listProperties(): Promise<Property[]>;
  getProperty(id: string): Promise<Property | null>;
  createViewingRequest(input: Omit<ViewingRequest, "id" | "created_at">): Promise<ViewingRequest>;
  listViewingRequests(): Promise<ViewingRequest[]>;
  updateViewingRequestStatus(id: string, status: ViewingRequest["status"]): Promise<ViewingRequest | null>;
}

const memoryState = globalThis as typeof globalThis & {
  __hovaProperties?: Property[];
  __hovaRequests?: ViewingRequest[];
};

function memoryRepository(): PropertyRepository {
  memoryState.__hovaProperties ??= structuredClone(seedProperties);
  memoryState.__hovaRequests ??= [];
  return {
    async listProperties() { return structuredClone(memoryState.__hovaProperties ?? []); },
    async getProperty(id) { return structuredClone((memoryState.__hovaProperties ?? []).find((p) => p.id === id) ?? null); },
    async createViewingRequest(input) {
      const rows = memoryState.__hovaRequests ?? [];
      const existing = rows.find((row) => row.idempotency_key === input.idempotency_key);
      if (existing) return structuredClone(existing);
      const property = (memoryState.__hovaProperties ?? []).find((p) => p.id === input.property_id);
      if (!property || property.status !== "available") throw new Error("PROPERTY_UNAVAILABLE");
      const record: ViewingRequest = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
      rows.push(record);
      return structuredClone(record);
    },
    async listViewingRequests() { return structuredClone(memoryState.__hovaRequests ?? []); },
    async updateViewingRequestStatus(id, status) {
      const record = (memoryState.__hovaRequests ?? []).find((row) => row.id === id);
      if (!record) return null;
      record.status = status;
      return structuredClone(record);
    },
  };
}

function supabaseRepository(client: SupabaseClient): PropertyRepository {
  return {
    async listProperties() {
      const { data, error } = await client.from("properties").select("*").order("monthly_rent_usd");
      if (error) throw new Error(`Could not load properties: ${error.message}`);
      return (data ?? []) as Property[];
    },
    async getProperty(id) {
      const { data, error } = await client.from("properties").select("*").eq("id", id).maybeSingle();
      if (error) throw new Error(`Could not load property: ${error.message}`);
      return (data as Property | null) ?? null;
    },
    async createViewingRequest(input) {
      const { data, error } = await client.from("viewing_requests").upsert(input, { onConflict: "idempotency_key", ignoreDuplicates: false }).select("*").single();
      if (error) throw new Error(error.code === "23503" ? "PROPERTY_UNAVAILABLE" : `Could not create request: ${error.message}`);
      return data as ViewingRequest;
    },
    async listViewingRequests() {
      const { data, error } = await client.from("viewing_requests").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(`Could not load viewing requests: ${error.message}`);
      return (data ?? []) as ViewingRequest[];
    },
    async updateViewingRequestStatus(id, status) {
      const { data, error } = await client.from("viewing_requests").update({ status }).eq("id", id).select("*").maybeSingle();
      if (error) throw new Error(`Could not update request: ${error.message}`);
      return (data as ViewingRequest | null) ?? null;
    },
  };
}

let cached: PropertyRepository | undefined;
export function getRepository(): PropertyRepository {
  if (cached) return cached;
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    const client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cached = supabaseRepository(client);
  } else {
    cached = memoryRepository();
  }
  return cached;
}
