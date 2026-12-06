import { describe, expect, it } from "vitest";
import { markPossibleDuplicates } from "@/lib/duplicates";

describe("markPossibleDuplicates", () => {
  it("flags leads sharing both whatsapp and eventDate", () => {
    const leads = [
      { id: "1", whatsapp: "21999998888", eventDate: "2026-12-20" },
      { id: "2", whatsapp: "21999998888", eventDate: "2026-12-20" },
      { id: "3", whatsapp: "21999998888", eventDate: "2026-12-25" },
      { id: "4", whatsapp: "21988887777", eventDate: "2026-12-20" },
    ];

    const result = markPossibleDuplicates(leads);

    expect(result.find((l) => l.id === "1")?.isPossibleDuplicate).toBe(true);
    expect(result.find((l) => l.id === "2")?.isPossibleDuplicate).toBe(true);
    expect(result.find((l) => l.id === "3")?.isPossibleDuplicate).toBe(false);
    expect(result.find((l) => l.id === "4")?.isPossibleDuplicate).toBe(false);
  });
});
