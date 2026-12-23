"use client";
import { useState } from "react";
export default function DeleteData() {
  const [done, setDone] = useState(false);
  async function go() {
    if (!confirm("Do të fshihen të gjitha fotot dhe konsultat e tua. Vazhdo?")) return;
    const r = await fetch("/api/me/delete", { method: "POST" });
    if (r.ok) { setDone(true); location.reload(); }
  }
  return <button className="btn btn-ghost" onClick={go} disabled={done}>{done ? "U fshinë" : "Fshi fotot dhe të dhënat e mia"}</button>;
}
