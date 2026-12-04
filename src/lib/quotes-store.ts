import crypto from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase";
import type {
  QuoteItemInput,
  QuoteSubmission,
  ShowroomVisitSubmission,
} from "@/types/catalog";

function generateRefCode(prefix: string): string {
  if (prefix === "SE") {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars[crypto.randomInt(0, chars.length)];
    }
    return `SE-${code}`;
  }
  const num = crypto.randomInt(1000, 9999);
  return `${prefix}-${new Date().getFullYear()}-${num}`;
}

export async function listQuotes(): Promise<QuoteSubmission[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id as string,
    referenceCode: row.reference_code as string,
    customerName: row.customer_name as string,
    phone: row.phone as string,
    projectType: row.project_type as QuoteSubmission["projectType"],
    notes: (row.notes as string) ?? "",
    items: (row.items as QuoteItemInput[]) ?? [],
    status: (row.status as QuoteSubmission["status"]) ?? "new",
    createdAt: row.created_at as string,
  }));
}

export async function createQuote(input: {
  customerName: string;
  phone?: string;
  projectType: QuoteSubmission["projectType"];
  notes?: string;
  items: QuoteItemInput[];
}): Promise<QuoteSubmission> {
  const supabase = getSupabaseAdmin();
  const referenceCode = generateRefCode("SE");

  const { data, error } = await supabase
    .from("quotes")
    .insert({
      reference_code: referenceCode,
      customer_name: input.customerName.trim(),
      phone: (input.phone ?? "").trim(),
      project_type: input.projectType,
      notes: (input.notes ?? "").trim(),
      items: input.items,
      status: "new",
    })
    .select("*")
    .single();

  if (error) throw error;

  return {
    id: data.id as string,
    referenceCode: data.reference_code as string,
    customerName: data.customer_name as string,
    phone: data.phone as string,
    projectType: data.project_type as QuoteSubmission["projectType"],
    notes: (data.notes as string) ?? "",
    items: (data.items as QuoteItemInput[]) ?? [],
    status: (data.status as QuoteSubmission["status"]) ?? "new",
    createdAt: data.created_at as string,
  };
}

export async function listVisits(): Promise<ShowroomVisitSubmission[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("showroom_visits")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id as string,
    referenceCode: row.reference_code as string,
    visitorName: row.visitor_name as string,
    phone: row.phone as string,
    showroom: row.showroom as "turbhe" | "boisar",
    preferredDate: row.preferred_date as string,
    notes: (row.notes as string) ?? "",
    createdAt: row.created_at as string,
  }));
}

export async function createVisit(input: {
  visitorName: string;
  phone: string;
  showroom: "turbhe" | "boisar";
  preferredDate: string;
  notes?: string;
}): Promise<ShowroomVisitSubmission> {
  const supabase = getSupabaseAdmin();
  const referenceCode = generateRefCode("SMV");

  const { data, error } = await supabase
    .from("showroom_visits")
    .insert({
      reference_code: referenceCode,
      visitor_name: input.visitorName.trim(),
      phone: input.phone.trim(),
      showroom: input.showroom,
      preferred_date: input.preferredDate,
      notes: (input.notes ?? "").trim(),
    })
    .select("*")
    .single();

  if (error) throw error;

  return {
    id: data.id as string,
    referenceCode: data.reference_code as string,
    visitorName: data.visitor_name as string,
    phone: data.phone as string,
    showroom: data.showroom as "turbhe" | "boisar",
    preferredDate: data.preferred_date as string,
    notes: (data.notes as string) ?? "",
    createdAt: data.created_at as string,
  };
}
