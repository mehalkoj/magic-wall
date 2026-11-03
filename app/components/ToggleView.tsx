"use client";

import { useState } from "react";
import Texas from "./Texas";
import US from "./US";

export default function ToggleView() {
  const [active, setActive] = useState<"A" | "B">("A");

  return (
    <div className="">

      <div className="flex flex-row gap-2 justify-center">
        <button className="w-27 border-2 rounded-lg p-1 font-serif" onClick={() => setActive("A")}>United States</button>
        <button className="w-27 border-2 rounded-lg p-1 font-serif" onClick={() => setActive("B")}>Texas</button>
      </div>

        <div style={{ display: active === "A" ? "block" : "none" }}>
          <US />
        </div>
      <div style={{ display: active === "B" ? "block" : "none" }}>
        <Texas />
      </div>
    </div>
  );
}
