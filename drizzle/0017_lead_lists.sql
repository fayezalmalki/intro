CREATE TABLE `lead_lists` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`name` text NOT NULL,
	`market` text DEFAULT 'SA' NOT NULL,
	`goal` text,
	`targeting` text DEFAULT '{}' NOT NULL,
	`companies` text DEFAULT '[]' NOT NULL,
	`expected` integer,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `lead_lists_account_idx` ON `lead_lists` (`account_id`);--> statement-breakpoint
ALTER TABLE `leads` ADD `list_id` text REFERENCES lead_lists(id) ON DELETE set null;--> statement-breakpoint
CREATE INDEX `leads_list_idx` ON `leads` (`list_id`);