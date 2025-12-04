// src/components/header.tsx
export function Header() {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto p-4 md:p-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">週間勤務申請</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">申請</button>
      </div>
    </header>
  );
}