CREATE TABLE `mail_connections` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider` text DEFAULT 'google' NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`refresh_token` text NOT NULL,
	`scope` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`last_error` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mail_connections_account_idx` ON `mail_connections` (`account_id`);--> statement-breakpoint
ALTER TABLE `outbound` ADD `via` text DEFAULT 'intro' NOT NULL;