"use client";

import { useEffect, useRef, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function WaiterPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const previousOrderIdsRef = useRef(new Set());
  const firstLoadRef = useRef(true);

  function playBeep() {
    try {
      const audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime);

      gainNode.gain.setValueAtTime(0.25, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.4
      );

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.4);
    } catch (error) {
      console.error("SOUND_ERROR:", error);
    }
  }

  function enableSound() {
    setSoundEnabled(true);
    playBeep();
  }

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "orders"),
      (snapshot) => {
        const allOrders = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));

        const activeOrders = allOrders
          .filter((order) => {
            return (
              order.restaurantId === "demo-restaurant" &&
              order.status === "new"
            );
          })
          .sort((a, b) => {
            return (b.createdAtMs || 0) - (a.createdAtMs || 0);
          });

        const currentIds = new Set(activeOrders.map((order) => order.id));

        if (!firstLoadRef.current && soundEnabled) {
          const hasNewOrder = activeOrders.some(
            (order) => !previousOrderIdsRef.current.has(order.id)
          );

          if (hasNewOrder) {
            playBeep();
          }
        }

        previousOrderIdsRef.current = currentIds;
        firstLoadRef.current = false;

        setOrders(activeOrders);
        setLoading(false);
      },
      (error) => {
        console.error("WAITER_LISTENER_ERROR:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [soundEnabled]);

  async function completeOrder(orderId) {
    if (processingId) return;

    setProcessingId(orderId);

    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: "completed",
        completedAt: serverTimestamp(),
        completedAtMs: Date.now(),
      });
    } catch (error) {
      console.error("COMPLETE_ORDER_ERROR:", error);
      alert("صار خطأ أثناء إنهاء الطلب");
    }

    setProcessingId(null);
  }

  function getOrderColor(type) {
    if (type === "نادل") return "border-blue-500 bg-blue-950/40";
    if (type === "الحساب") return "border-green-500 bg-green-950/40";
    if (type === "ماء") return "border-cyan-500 bg-cyan-950/40";
    if (type === "مناديل") return "border-purple-500 bg-purple-950/40";

    return "border-white/10 bg-slate-800";
  }

  function getOrderBadge(type) {
    if (type === "نادل") return "bg-blue-600";
    if (type === "الحساب") return "bg-green-600";
    if (type === "ماء") return "bg-cyan-600";
    if (type === "مناديل") return "bg-purple-600";

    return "bg-slate-600";
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">لوحة النادل</h1>

            <p className="text-slate-400">
              الطلبات تظهر هنا مباشرة بدون تحديث الصفحة
            </p>
          </div>

          <div className="flex gap-3 items-center">
            <div className="bg-slate-800 rounded-2xl px-5 py-3 font-bold border border-white/10">
              الطلبات الحالية: {orders.length}
            </div>

            <button
              type="button"
              onClick={enableSound}
              className={`rounded-2xl px-5 py-3 font-bold border ${
                soundEnabled
                  ? "bg-green-600 border-green-400"
                  : "bg-slate-800 border-white/10"
              }`}
            >
              {soundEnabled ? "الصوت مفعل" : "تفعيل الصوت"}
            </button>
          </div>
        </div>

        {loading && (
          <div className="bg-slate-800 rounded-2xl p-6 text-center text-slate-300">
            جاري تحميل الطلبات...
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="bg-slate-800 rounded-2xl p-6 text-center text-slate-300">
            لا توجد طلبات حالياً
          </div>
        )}

        <div className="space-y-4">
          {orders.map((order, index) => (
            <div
              key={order.id}
              className={`border rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${getOrderColor(
                order.type
              )}`}
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="text-3xl font-bold">
                    طاولة رقم {order.table}
                  </div>

                  {index === 0 && (
                    <span className="bg-red-600 text-white text-xs px-3 py-1 rounded-full font-bold">
                      أحدث طلب
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold ${getOrderBadge(
                      order.type
                    )}`}
                  >
                    {order.type}
                  </span>

                  <span className="text-slate-300">الحالة: {order.status}</span>
                </div>

                <div className="text-xs text-slate-500">
                  ID: {order.id.slice(0, 8)}
                </div>
              </div>

              <button
                type="button"
                disabled={processingId === order.id}
                onClick={() => completeOrder(order.id)}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-50 active:scale-95 transition rounded-2xl px-6 py-4 font-bold"
              >
                {processingId === order.id ? "جاري..." : "تم التنفيذ"}
              </button>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          WAITER_PAGE_ALERT_SOUND_V2
        </p>
      </div>
    </main>
  );
}