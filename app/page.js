export default async function Home({ searchParams }) {
  const params = await searchParams;

  const tableNumber = Number(params?.table);
  const table = tableNumber && tableNumber > 0 ? tableNumber : 1;

  const ok = params?.ok;
  const sent = params?.sent || "";

  let notice = "جاهز لاستلام طلبك";
  let noticeClass = "bg-slate-700 text-white border-white/10";

  if (ok === "1") {
    notice = `✅ تم استلام طلبك: ${sent} — طاولة رقم ${table}`;
    noticeClass = "bg-green-600 text-white border-green-400";
  }

  if (ok === "0") {
    notice = "⚠️ صار خطأ بالإرسال. حاول مرة ثانية.";
    noticeClass = "bg-red-600 text-white border-red-400";
  }

  const services = [
    {
      label: "نادل",
      className: "bg-blue-600 hover:bg-blue-700",
    },
    {
      label: "الحساب",
      className: "bg-green-600 hover:bg-green-700",
    },
    {
      label: "ماء",
      className: "bg-cyan-600 hover:bg-cyan-700",
    },
    {
      label: "مناديل",
      className: "bg-purple-600 hover:bg-purple-700",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-800 rounded-3xl p-6 shadow-2xl">
        <h1 className="text-2xl font-bold text-center mb-2">خدمة الطاولة</h1>

        <p className="text-slate-300 text-center mb-2">
          رقم الطاولة: {table}
        </p>

        <p className="text-slate-400 text-center mb-5">
          اضغط على الخدمة المطلوبة
        </p>

        <div
          className={`mb-5 rounded-2xl p-4 text-center font-bold border min-h-[56px] flex items-center justify-center ${noticeClass}`}
        >
          {notice}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {services.map((service) => (
            <a
              key={service.label}
              href={`/api/order?table=${table}&type=${encodeURIComponent(
                service.label
              )}`}
              className={`${service.className} p-5 rounded-2xl font-bold text-center active:scale-95 transition`}
            >
              {service.label}
            </a>
          ))}
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          CUSTOMER_PAGE_LINK_MODE_V1
        </p>
      </div>
    </main>
  );
}