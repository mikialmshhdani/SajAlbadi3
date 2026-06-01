import { NextResponse } from "next/server";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function GET(request) {
  const url = new URL(request.url);

  const tableNumber = Number(url.searchParams.get("table"));
  const table = tableNumber && tableNumber > 0 ? tableNumber : 1;

  const type = url.searchParams.get("type") || "طلب";

  try {
    await addDoc(collection(db, "orders"), {
      restaurantId: "demo-restaurant",
      table: table,
      type: type,
      status: "new",
      createdAt: serverTimestamp(),
      createdAtMs: Date.now(),
    });

    return NextResponse.redirect(
      `${url.origin}/?table=${table}&ok=1&sent=${encodeURIComponent(type)}`
    );
  } catch (error) {
    console.error("ORDER_SEND_ERROR:", error);

    return NextResponse.redirect(
      `${url.origin}/?table=${table}&ok=0&sent=${encodeURIComponent(type)}`
    );
  }
}