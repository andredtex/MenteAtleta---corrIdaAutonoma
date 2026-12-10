const sessionSpecs = [
  { day: 0, title: "Segunda · Trote e caminhada", repetitions: 3, jog: 4 },
  { day: 2, title: "Quarta · Trote e caminhada", repetitions: 4, jog: 3 },
  { day: 5, title: "Sábado · Trote e caminhada", repetitions: 5, jog: 5 },
];

export function previewWeek(monday: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(monday)) return [];
  const start = new Date(monday + "T00:00:00Z");
  if (isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== monday || start.getUTCDay() !== 1) return [];

  return sessionSpecs.map(({ day, title, repetitions, jog }) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + day);
    const steps = ["- 15m 50-69% HR"];
    for (let repeat = 0; repeat < repetitions; repeat++) {
      steps.push(`- ${jog}m 60-69% HR`, "- 1m 50-59% HR");
    }
    steps.push("- 5m 50-69% HR");
    return { id: `demo-run-${monday}-${day}`, date: date.toISOString().slice(0, 10),
      title, minutes: 20 + repetitions * (jog + 1), steps };
  });
}

export type DemoWorkout = ReturnType<typeof previewWeek>[number];

export function importWeek(calendar: DemoWorkout[], week: DemoWorkout[]) {
  const existing = new Set(calendar.map(({ id }) => id));
  const outcomes = week.map((workout) => ({ workout, added: !existing.has(workout.id) }));
  return { calendar: [...calendar, ...outcomes.filter(({ added }) => added).map(({ workout }) => workout)], outcomes };
}
