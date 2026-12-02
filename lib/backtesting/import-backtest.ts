import type { ItemSlug } from "@/config/items";
import { ITEMS_BY_SLUG } from "@/config/items";
import { generateTop5Prediction } from "@/lib/prediction/ensemble";
import type { RoundLike } from "@/lib/analytics/helpers";

export interface ImportBacktestRound {
  roundNumber: number;
  actual: ItemSlug;
  top5: ItemSlug[];
  isWin: boolean;
  rank: number; // ترتيب العنصر الفعلي في الـ Top 5 (أو 0 لو خارجها)
}

export interface ImportBacktestResult {
  totalRounds: number;
  wins: number;
  losses: number;
  winRate: number;
  vegetablesWins: number;
  meatsWins: number;
  details: ImportBacktestRound[];
}

/**
 * تشغيل Backtesting على الجولات المستوردة
 * يمشي جولة جولة ويقارن التوقع بالنتيجة الفعلية
 */
export function runImportBacktest(
  rounds: RoundLike[],
  minTraining: number = 10
): ImportBacktestResult {
  if (rounds.length <= minTraining) {
    return {
      totalRounds: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      vegetablesWins: 0,
      meatsWins: 0,
      details: [],
    };
  }

  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  const details: ImportBacktestRound[] = [];
  let wins = 0;
  let losses = 0;
  let vegetablesWins = 0;
  let meatsWins = 0;

  for (let i = minTraining; i < sorted.length; i++) {
    const training = sorted.slice(0, i);
    const actual = sorted[i].itemSlug;

    try {
      const top5 = generateTop5Prediction({ rounds: training });
      const allTop5 = [...top5.vegetables, ...top5.meats].map((x) => x.slug);

      const actualIndex = allTop5.indexOf(actual);
      const isWin = actualIndex !== -1;
      const rank = isWin ? actualIndex + 1 : 0;

      if (isWin) {
        wins++;
        const vegSlugs = top5.vegetables.map((v) => v.slug);
        if (vegSlugs.includes(actual)) {
          vegetablesWins++;
        } else {
          meatsWins++;
        }
      } else {
        losses++;
      }

      details.push({
        roundNumber: sorted[i].roundNumber,
        actual,
        top5: allTop5,
        isWin,
        rank,
      });
    } catch (err) {
      console.error(`خطأ في الجولة #${sorted[i].roundNumber}:`, err);
    }
  }

  const totalRounds = wins + losses;

  return {
    totalRounds,
    wins,
    losses,
    winRate: totalRounds > 0 ? wins / totalRounds : 0,
    vegetablesWins,
    meatsWins,
    details,
  };
}