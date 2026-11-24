export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold bg-gradient-to-l from-primary via-secondary to-accent bg-clip-text text-transparent">
        CAT PREDICTOR AI
      </h1>
      <p className="text-text-secondary text-lg">محلل القط اللعوب الذكي</p>
      <div className="flex gap-3 mt-4">
        <span className="px-4 py-2 rounded-button bg-primary text-white font-medium">
          اختبار الألوان
        </span>
        <span className="px-4 py-2 rounded-button bg-success text-white font-medium">
          نجاح
        </span>
        <span className="px-4 py-2 rounded-button bg-danger text-white font-medium">
          خطأ
        </span>
      </div>
      <p className="text-sm text-text-secondary mt-6">
        إذا شفت ألوان بنفسجية وأزرار ملونة ونص عربي على اليمين — الإعداد صحيح ✅
      </p>
    </main>
  );
}