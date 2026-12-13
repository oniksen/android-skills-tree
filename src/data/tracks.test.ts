import { describe, expect, it } from "vitest";
import { tracks, getTrackById, DEFAULT_TRACK_ID } from "./tracks";
import { directions } from "./directions";

describe("tracks", () => {
  it("keeps the six track ids and the android default", () => {
    expect(tracks.map((t) => t.id)).toEqual([
      "android",
      "kmp",
      "form_factors",
      "graphics",
      "hardware",
      "enterprise",
    ]);
    expect(DEFAULT_TRACK_ID).toBe("android");
    expect(getTrackById("graphics")?.name).toBeTruthy();
    expect(directions).toBe(tracks);
  });
});
