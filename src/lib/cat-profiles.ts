export type CatId = "sweet" | "cake";

type StatusTone = "ok" | "soon" | "due";

export const catProfiles: Record<
  CatId,
  {
    name: string;
    lineKey: CatId;
    chartColor: string;
    latestWeight: { date: Date; value: string; unit: string };
    statusItems: {
      label: string;
      value: string;
      progress: number;
      tone: StatusTone;
    }[];
  }
> = {
  sweet: {
    name: "甜心",
    lineKey: "sweet",
    chartColor: "var(--chart-1)",
    latestWeight: {
      date: new Date(),
      value: "7.8",
      unit: "斤",
    },
    statusItems: [
      {
        label: "疫苗",
        value: "剩余 18 天",
        progress: 65,
        tone: "soon",
      },
      {
        label: "驱虫",
        value: "剩余 32 天",
        progress: 40,
        tone: "ok",
      },
    ],
  },
  cake: {
    name: "蛋糕",
    lineKey: "cake",
    chartColor: "var(--chart-2)",
    latestWeight: {
      date: new Date(),
      value: "7.2",
      unit: "斤",
    },
    statusItems: [
      {
        label: "疫苗",
        value: "剩余 7 天",
        progress: 85,
        tone: "due",
      },
      {
        label: "驱虫",
        value: "剩余 21 天",
        progress: 55,
        tone: "soon",
      },
    ],
  },
};

