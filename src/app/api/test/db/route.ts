import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    // Test connection
    const { data, error } = await db
      .from("users")
      .select("id, email, name")
      .limit(1);

    if (error) {
      console.error("DB Error:", error);
      return NextResponse.json({ 
        status: "error", 
        message: error.message,
        details: error 
      });
    }

    return NextResponse.json({ 
      status: "ok", 
      message: "Database connected",
      data 
    });
  } catch (err: any) {
    console.error("Connection error:", err);
    return NextResponse.json({ 
      status: "error", 
      message: err?.message || "Unknown error" 
    });
  }
}