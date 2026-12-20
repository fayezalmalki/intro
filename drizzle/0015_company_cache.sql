CREATE TABLE `company_cache` (
	`domain` text NOT NULL,
	`market` text NOT NULL,
	`name` text NOT NULL,
	`name_ar` text,
	`sector` text NOT NULL,
	`size` text DEFAULT 'unknown' NOT NULL,
	`category` text,
	`city` text,
	`source` text NOT NULL,
	`seen` integer DEFAULT 1 NOT NULL,
	`first_seen` text NOT NULL,
	`last_seen` text NOT NULL,
	PRIMARY KEY(`domain`, `market`)
);
--> statement-breakpoint
CREATE INDEX `company_cache_market_sector_idx` ON `company_cache` (`market`,`sector`);