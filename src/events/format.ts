export function formatPrice(value: number): string {
	const hasCents = Math.round(value * 100) % 100 !== 0;
	return `$${value.toLocaleString("en-US", {
		minimumFractionDigits: hasCents ? 2 : 0,
		maximumFractionDigits: 2,
	})}`;
}

export function formatCount(
	count: number,
	singular: string,
	plural: string,
): string {
	return `${count.toLocaleString("en-US")} ${count === 1 ? singular : plural}`;
}

/** Events are detected by polling, so start times are only good to ~15 min. */
export function roundToQuarterHour(iso: string): Date {
	const quarterHour = 15 * 60 * 1000;
	return new Date(Math.round(Date.parse(iso) / quarterHour) * quarterHour);
}
