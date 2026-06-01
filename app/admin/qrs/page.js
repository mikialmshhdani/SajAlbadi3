"use client";

import { useEffect, useState } from "react";

export default function QRPage() {
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  const tables = Array.from({ length: 20 }, (_, i) => i + 1);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">QR الطاولات</h1>

        <p className="text-slate-400 mb-6">
          كل QR يفتح صفحة الطلبات الخاصة بنفس رقم الطاولة
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {tables.map((table) => {
            const url = baseUrl ? `${baseUrl}/?table=${table}` : "";

            const qrImage = url
              ? "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=" +
                encodeURIComponent(url)
              : "";

            return (
              <div
                key={table}
                className="bg-white text-black rounded-2xl p-5 text-center"
              >
                <h2 className="text-xl font-bold mb-4">طاولة #{table}</h2>

                <div className="bg-white p-4 rounded-xl flex justify-center items-center min-h-[210px]">
                  {qrImage ? (
                    <img
                      src={qrImage}
                      alt={`QR طاولة ${table}`}
                      className="w-[180px] h-[180px]"
                    />
                  ) : (
                    <p className="text-black">Loading...</p>
                  )}
                </div>

                <p className="text-xs mt-3 break-all text-slate-600">
                  {url}
                </p>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          QR_PAGE_DYNAMIC_BASE_URL_V1
        </p>
      </div>
    </main>
  );
}