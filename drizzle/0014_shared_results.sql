CREATE TABLE `shared_results` (
	`id` text PRIMARY KEY NOT NULL,
	`tool` text NOT NULL,
	`query` text NOT NULL,
	`market` text NOT NULL,
	`lang` text NOT NULL,
	`data` text NOT NULL,
	`views` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
