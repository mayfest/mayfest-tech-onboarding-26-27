"use client";
import { useState } from "react";

export default function CardLab() {
  const [gap, setGap] = useState(8);
  const [padding, setPadding] = useState(16);
  const [row, setRow] = useState(false);
  return (
    <fieldset className="card-lab">
      <legend>Try the box model</legend>
      <p>
        Change one property at a time. Watch the space inside the border and
        between the two labels.
      </p>
      <label>
        Padding · {padding}px{" "}
        <input
          type="range"
          min="0"
          max="32"
          value={padding}
          onChange={(e) => setPadding(Number(e.target.value))}
        />
      </label>
      <label>
        Gap · {gap}px{" "}
        <input
          type="range"
          min="0"
          max="32"
          value={gap}
          onChange={(e) => setGap(Number(e.target.value))}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={row}
          onChange={(e) => setRow(e.target.checked)}
        />{" "}
        Arrange as a row
      </label>
      <div
        className="lab-preview"
        style={{ padding, gap, flexDirection: row ? "row" : "column" }}
      >
        <strong>Paper Moons</strong>
        <span>14:30 · North Tent</span>
      </div>
      <code>
        {"padding: " +
          padding +
          "px; gap: " +
          gap +
          "px; flex-direction: " +
          (row ? "row" : "column") +
          ";"}
      </code>
    </fieldset>
  );
}
