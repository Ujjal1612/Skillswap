CREATE TABLE `credit_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sessionId` int,
	`amount` int NOT NULL,
	`reason` varchar(160) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `credit_transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `exchange_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`offerId` int NOT NULL,
	`learnerId` int NOT NULL,
	`teacherId` int NOT NULL,
	`status` enum('proposed','confirmed','completed','cancelled') NOT NULL DEFAULT 'proposed',
	`scheduledAt` timestamp,
	`mode` varchar(120) NOT NULL DEFAULT 'To be decided',
	`notes` text,
	`credits` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `exchange_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `skill_offers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`ownerName` varchar(120) NOT NULL,
	`ownerInitials` varchar(8) NOT NULL,
	`ownerAccent` varchar(24) NOT NULL DEFAULT 'violet',
	`ownerRole` varchar(160) NOT NULL,
	`campus` varchar(160) NOT NULL DEFAULT 'Northbridge University',
	`title` varchar(120) NOT NULL,
	`description` text NOT NULL,
	`category` varchar(40) NOT NULL DEFAULT 'Other',
	`wantsToLearn` varchar(160) NOT NULL DEFAULT '',
	`availability` varchar(120) NOT NULL DEFAULT 'Flexible',
	`rating` int NOT NULL DEFAULT 500,
	`sessionCount` int NOT NULL DEFAULT 0,
	`status` enum('active','paused') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `skill_offers_id` PRIMARY KEY(`id`)
);
