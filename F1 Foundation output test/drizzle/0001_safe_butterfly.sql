CREATE TABLE `grammar_submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`student_class` text NOT NULL,
	`answers` text NOT NULL,
	`auto_score` integer NOT NULL,
	`final_score` integer,
	`section_scores` text NOT NULL,
	`weaknesses` text NOT NULL,
	`review_status` text DEFAULT 'pending' NOT NULL,
	`duration_seconds` integer DEFAULT 1200 NOT NULL,
	`submitted_by_timer` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`reviewed_at` text
);
--> statement-breakpoint
DROP TABLE `submissions`;