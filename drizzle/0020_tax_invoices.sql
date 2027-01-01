CREATE TABLE `billing_details` (
	`account_id` text PRIMARY KEY NOT NULL,
	`name` text,
	`vat` text,
	`address` text,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `tax_invoices` (
	`seq` integer PRIMARY KEY NOT NULL,
	`id` text NOT NULL,
	`order_id` text NOT NULL,
	`account_id` text NOT NULL,
	`issued_at` text NOT NULL,
	`body` text NOT NULL,
	`previous_hash` text NOT NULL,
	`hash` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tax_invoices_id_unique` ON `tax_invoices` (`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `tax_invoices_order_id_unique` ON `tax_invoices` (`order_id`);