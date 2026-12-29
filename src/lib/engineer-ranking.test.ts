import { describe, expect, it } from "vitest";
import { engineerScore, rankEngineers } from "@/lib/engineer-ranking";
import type { Engineer } from "@/lib/domain";
const make = (id: string, rating: number, reviews: number, experience: number, specialty: Engineer["specialty"] = "civil"): Engineer => ({ id, name: id, photo: "", specialty, neighbourhood: "Hargeisa", years_experience: experience, short_bio: "", rating, review_count: reviews, verified: true, is_demo: true, projects: [] });
describe("engineer ranking", () => {
  it("uses the required review-adjusted score", () => expect(engineerScore(make("a", 4.8, 20, 5))).toBeCloseTo((20 * 4.8 + 5 * 4.8) / 25));
  it("ranks and filters deterministically", () => { const rows = [make("low", 5, 1, 20, "electrical"), make("top", 4.9, 50, 8, "electrical"), make("other", 4, 100, 30)]; expect(rankEngineers(rows, { specialty: "electrical", minExperience: 5 }).map((x) => x.id)).toEqual(["low", "top"]); });
  it("supports experience sorting and limits", () => expect(rankEngineers([make("a", 4, 2, 3), make("b", 3, 2, 10)], { sortBy: "experience", limit: 1 })[0]?.id).toBe("b"));
});
