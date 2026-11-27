import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const submissions = sqliteTable("grammar_submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  studentClass: text("student_class").notNull(),
  answers: text("answers").notNull(),
  autoScore: integer("auto_score").notNull(),
  finalScore: integer("final_score"),
  sectionScores: text("section_scores").notNull(),
  weaknesses: text("weaknesses").notNull(),
  reviewStatus: text("review_status").notNull().default("pending"),
  durationSeconds: integer("duration_seconds").notNull().default(1200),
  submittedByTimer: integer("submitted_by_timer", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  reviewedAt: text("reviewed_at"),
});
