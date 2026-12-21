"use client";
export default function Print() {
  return <button onClick={() => window.print()}>Print or save PDF</button>;
}
