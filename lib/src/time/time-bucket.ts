// local midnight of a "YYYY-MM-DD" date, so labels stay on calendar days
export const parseDay = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00`);

// "YYYY-MM-DD" in local time (toISOString would shift a day east of UTC)
const toIsoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, days: number) => {
  const result = new Date(d);
  result.setDate(d.getDate() + days);
  return result;
};

// ISO dates compare correctly as strings
export function isInTimeBucket(date: string, bucket: string): boolean {
  const [from, to] = bucket.split("_");
  return date >= from! && (!to || date <= to);
}

// a bucket's value is its real date range "from_to" ("from_" for the open
// last one), so checking a date against it never needs the start date.
// with days = 7: bucket 0 = start..+7 days, bucket 1 = +8..+14, …
// the last bucket is open-ended ("and beyond").
export function makeTimeBuckets({
  days,
  count,
  locale = "en-GB",
  openEndLabel = "and beyond",
}: {
  days: number; // days per bucket
  count: number; // number of buckets
  locale?: string; // for the date labels
  openEndLabel?: string; // label after the last bucket's start date
}) {
  const windowDays = days * count;

  const formatBucketDate = (d: Date) =>
    d.toLocaleDateString(locale, { day: "numeric", month: "short" });

  function getTimeBuckets(start: string): string[] {
    const startDay = parseDay(start);
    return Array.from({ length: count }, (_, i) => {
      const from = toIsoDay(addDays(startDay, i === 0 ? 0 : i * days + 1));
      const to = toIsoDay(addDays(startDay, (i + 1) * days));
      return i === count - 1 ? `${from}_` : `${from}_${to}`;
    });
  }

  // the bucket (value) `date` falls in, counting buckets from `start`;
  // anything before start clamps into the first
  function getTimeBucket(date: string, start: string): string {
    const buckets = getTimeBuckets(start);
    return buckets.find((bucket) => isInTimeBucket(date, bucket)) ?? buckets[0]!;
  }

  // "15 Dec–22 Dec" / "20 Jan and beyond"
  function formatTimeBucket(bucket: string): string {
    const [from, to] = bucket.split("_");
    const fromLabel = formatBucketDate(parseDay(from!));
    return to
      ? `${fromLabel}–${formatBucketDate(parseDay(to))}`
      : `${fromLabel} ${openEndLabel}`;
  }

  return {
    windowDays,
    getTimeBuckets,
    getTimeBucket,
    isInTimeBucket,
    formatTimeBucket,
  };
}
