CREATE TABLE `place_pages` (
	`city` text NOT NULL,
	`category` text NOT NULL,
	`lang` text NOT NULL,
	`places` text NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	`built_at` text NOT NULL,
	PRIMARY KEY(`city`, `category`, `lang`)
);
