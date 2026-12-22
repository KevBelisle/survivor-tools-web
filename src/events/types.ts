import type { NewsSource } from "@/news/types";
import type { ProductImage } from "@/shop/types";

export type EventChangeType =
	| "new_product"
	| "restock"
	| "price_increase"
	| "price_decrease";

/** A sale was announced by a Kickstarter update or newsletter, and is not just
 * prices going back up when one ends. */
export type EventCategory = "sale" | "restock";

export interface EventProductSummary {
	id: string;
	handle: string;
	title: string;
	primaryImage: ProductImage | null;
}

export interface EventProductChange {
	changeType: EventChangeType;
	oldValue: string | null;
	newValue: string | null;
	productId: string;
	variantId: string;
	recordedAt: string;
	product: EventProductSummary;
}

export interface EventNewsItem {
	id: number;
	title: string;
	publishedAt: string;
	source: NewsSource;
	sourceLabel: string;
}

export interface SalesEvent {
	id: number;
	startedAt: string;
	endedAt: string;
	/** Missing until the API that sends it is deployed. */
	category?: EventCategory;
	productChanges: EventProductChange[];
	newsItems: EventNewsItem[];
}

export interface EventsResponse {
	events: SalesEvent[];
}
