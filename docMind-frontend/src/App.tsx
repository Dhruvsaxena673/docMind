import { useState } from "react";

export default function App() {
  const [result, setResult] = useState("");

  const checkBackend = async () => {
    try {
      const res = await fetch("/api/health");
      setResult(JSON.stringify(await res.json()));
    } catch {
      setResult("Could not reach the backend");
    }
  };

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="text-3xl font-bold text-indigo-600">DocMind</h1>
      <button
        onClick={checkBackend}
        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
      >
        Check backend
      </button>
      <p className="mt-4 text-sm text-slate-600">{result}</p>
    </div>
  );
}