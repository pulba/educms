CREATE TABLE `admission_majors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`program_id` integer NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`quota` integer DEFAULT 0 NOT NULL,
	`current_applicants` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`sort_order` integer DEFAULT 0,
	`created_at` text,
	FOREIGN KEY (`program_id`) REFERENCES `admission_programs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `admission_programs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`academic_year` text NOT NULL,
	`is_active` integer DEFAULT false,
	`registration_open` integer DEFAULT false,
	`start_date` text,
	`end_date` text,
	`enable_major_selection` integer DEFAULT false,
	`max_applicants` integer,
	`auto_close_when_full` integer DEFAULT false,
	`description` text,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admission_programs_slug_unique` ON `admission_programs` (`slug`);--> statement-breakpoint
CREATE TABLE `agendas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`event_date` text NOT NULL,
	`event_time` text NOT NULL,
	`location` text NOT NULL,
	`description` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `agendas_slug_unique` ON `agendas` (`slug`);--> statement-breakpoint
CREATE TABLE `extracurriculars` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`category` text DEFAULT 'Umum',
	`short_description` text,
	`description` text,
	`coach_name` text,
	`contact_person` text,
	`contact_whatsapp` text,
	`schedule` text,
	`image_url` text,
	`achievements_count` integer DEFAULT 0,
	`achievements_list` text,
	`is_active` integer DEFAULT true,
	`sort_order` integer DEFAULT 0,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `extracurriculars_slug_unique` ON `extracurriculars` (`slug`);--> statement-breakpoint
CREATE TABLE `galleries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`album_id` integer,
	`image_url` text NOT NULL,
	`alt_text` text NOT NULL,
	`category` text DEFAULT 'Umum',
	`span` text DEFAULT 'small',
	`sort_order` integer DEFAULT 0,
	`is_featured` integer DEFAULT false,
	FOREIGN KEY (`album_id`) REFERENCES `gallery_albums`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `gallery_albums` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`cover_image_url` text,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gallery_albums_slug_unique` ON `gallery_albums` (`slug`);--> statement-breakpoint
CREATE TABLE `majors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`excerpt` text,
	`content` text,
	`thumbnail` text,
	`seo_title` text,
	`seo_description` text,
	`is_active` integer DEFAULT true,
	`sort_order` integer DEFAULT 0,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `majors_slug_unique` ON `majors` (`slug`);--> statement-breakpoint
CREATE TABLE `menus` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`href` text NOT NULL,
	`parent_id` integer,
	`sort_order` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `osis_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`position` text,
	`photo` text,
	`description` text
);
--> statement-breakpoint
CREATE TABLE `registration_sequences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`program_id` integer NOT NULL,
	`prefix` text DEFAULT 'REG' NOT NULL,
	`year` text NOT NULL,
	`last_number` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`program_id`) REFERENCES `admission_programs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `registration_sequences_program_id_unique` ON `registration_sequences` (`program_id`);--> statement-breakpoint
CREATE TABLE `registration_status_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`registration_id` integer NOT NULL,
	`previous_status` text NOT NULL,
	`new_status` text NOT NULL,
	`changed_by` text,
	`admin_note` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`registration_id`) REFERENCES `registrations`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`registration_number` text NOT NULL,
	`program_id` integer NOT NULL,
	`major_id` integer,
	`status` text DEFAULT 'pending',
	`admin_note` text,
	`full_name` text NOT NULL,
	`nick_name` text,
	`birth_place` text NOT NULL,
	`birth_date` text NOT NULL,
	`gender` text NOT NULL,
	`religion` text NOT NULL,
	`phone` text,
	`email` text,
	`address` text NOT NULL,
	`origin_school` text NOT NULL,
	`origin_school_address` text,
	`father_name` text NOT NULL,
	`father_phone` text,
	`father_occupation` text,
	`father_address` text,
	`mother_name` text NOT NULL,
	`mother_phone` text,
	`mother_occupation` text,
	`mother_address` text,
	`extra_data` text,
	`created_at` text,
	`updated_at` text,
	FOREIGN KEY (`program_id`) REFERENCES `admission_programs`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`major_id`) REFERENCES `admission_majors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `registrations_registration_number_unique` ON `registrations` (`registration_number`);--> statement-breakpoint
CREATE TABLE `school_stats` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`stat_value` text NOT NULL,
	`stat_label` text NOT NULL,
	`icon_name` text NOT NULL,
	`sort_order` integer DEFAULT 0
);
--> statement-breakpoint
DROP TABLE `osis`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_pages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`content` text,
	`status` text DEFAULT 'draft',
	`author_id` text,
	`featured_image` text,
	`meta_description` text,
	`meta_keywords` text,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
INSERT INTO `__new_pages`("id", "title", "slug", "content", "status", "author_id", "featured_image", "meta_description", "meta_keywords", "created_at", "updated_at") SELECT "id", "title", "slug", "content", "status", "author_id", "featured_image", "meta_description", "meta_keywords", "created_at", "updated_at" FROM `pages`;--> statement-breakpoint
DROP TABLE `pages`;--> statement-breakpoint
ALTER TABLE `__new_pages` RENAME TO `pages`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `pages_slug_unique` ON `pages` (`slug`);--> statement-breakpoint
CREATE TABLE `__new_posts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`content` text,
	`excerpt` text,
	`status` text DEFAULT 'draft',
	`author_id` text,
	`category_id` integer,
	`featured_image` text,
	`tags` text,
	`meta_description` text,
	`meta_keywords` text,
	`view_count` integer DEFAULT 0,
	`created_at` text,
	`updated_at` text,
	`deleted_at` text,
	`published_at` text
);
--> statement-breakpoint
INSERT INTO `__new_posts`("id", "title", "slug", "content", "excerpt", "status", "author_id", "category_id", "featured_image", "tags", "meta_description", "meta_keywords", "view_count", "created_at", "updated_at", "deleted_at", "published_at") SELECT "id", "title", "slug", "content", "excerpt", "status", "author_id", "category_id", "featured_image", "tags", "meta_description", "meta_keywords", "view_count", "created_at", "updated_at", "deleted_at", "published_at" FROM `posts`;--> statement-breakpoint
DROP TABLE `posts`;--> statement-breakpoint
ALTER TABLE `__new_posts` RENAME TO `posts`;--> statement-breakpoint
CREATE UNIQUE INDEX `posts_slug_unique` ON `posts` (`slug`);--> statement-breakpoint
DROP INDEX `school_profile_key_unique`;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `school_name` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `school_logo` text DEFAULT '';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `school_favicon` text DEFAULT '';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `short_description` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `address` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `phone` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `email` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `social_facebook` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `social_instagram` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `social_youtube` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `accreditation` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `npsn` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `founded_year` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `curriculum` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `history_text` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `history_image` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `profile_hero_title` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `profile_hero_subtitle` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `profile_hero_image` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `google_maps_embed_url` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `vision_text` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `mission_items` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `principal_name` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `principal_message` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `principal_signature` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `principal_image` text NOT NULL;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `principal_quote` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `ppdb_is_active` integer DEFAULT false;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `ppdb_title` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `ppdb_description` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `terminology` text;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `enable_majors` integer DEFAULT true;--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_primary` text DEFAULT '#00288e';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_background` text DEFAULT '#f8fafc';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_surface` text DEFAULT '#ffffff';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_text` text DEFAULT '#334155';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_heading` text DEFAULT '#0f172a';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_link` text DEFAULT '#00288e';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_link_hover` text DEFAULT '#001a5c';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_border` text DEFAULT '#e2e8f0';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_accent` text DEFAULT '#3b82f6';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_badge` text DEFAULT '#eff6ff';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_secondary` text DEFAULT '#855300';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_tertiary` text DEFAULT '#4b1c00';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_color_neutral` text DEFAULT '#64748b';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_font_family` text DEFAULT 'Inter';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_radius` text DEFAULT 'md';--> statement-breakpoint
ALTER TABLE `school_profile` ADD `theme_shadow_level` text DEFAULT 'md';--> statement-breakpoint
ALTER TABLE `school_profile` DROP COLUMN `key`;--> statement-breakpoint
ALTER TABLE `school_profile` DROP COLUMN `value`;--> statement-breakpoint
DROP INDEX "admission_programs_slug_unique";--> statement-breakpoint
DROP INDEX "agendas_slug_unique";--> statement-breakpoint
DROP INDEX "categories_slug_unique";--> statement-breakpoint
DROP INDEX "extracurriculars_slug_unique";--> statement-breakpoint
DROP INDEX "gallery_albums_slug_unique";--> statement-breakpoint
DROP INDEX "majors_slug_unique";--> statement-breakpoint
DROP INDEX "pages_slug_unique";--> statement-breakpoint
DROP INDEX "posts_slug_unique";--> statement-breakpoint
DROP INDEX "registration_sequences_program_id_unique";--> statement-breakpoint
DROP INDEX "registrations_registration_number_unique";--> statement-breakpoint
DROP INDEX "users_uid_unique";--> statement-breakpoint
DROP INDEX "users_email_unique";--> statement-breakpoint
ALTER TABLE `inbox` ALTER COLUMN "created_at" TO "created_at" text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_uid_unique` ON `users` (`uid`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
ALTER TABLE `inbox` ADD `phone` text;--> statement-breakpoint
ALTER TABLE `inbox` ADD `subject` text NOT NULL;--> statement-breakpoint
ALTER TABLE `inbox` ADD `is_archived` integer DEFAULT false;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text,
	`email` text NOT NULL,
	`display_name` text,
	`photo_url` text,
	`role` text DEFAULT 'author',
	`is_active` integer DEFAULT true,
	`session_version` integer DEFAULT 1 NOT NULL,
	`last_login` text,
	`created_at` text
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "uid", "email", "display_name", "photo_url", "role", "is_active", "session_version", "last_login", "created_at") SELECT "id", "uid", "email", "display_name", "photo_url", "role", "is_active", "session_version", "last_login", "created_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
ALTER TABLE `banners` ADD `subtitle` text NOT NULL;--> statement-breakpoint
ALTER TABLE `banners` ADD `description` text NOT NULL;--> statement-breakpoint
ALTER TABLE `banners` ADD `primary_cta_text` text;--> statement-breakpoint
ALTER TABLE `banners` ADD `primary_cta_href` text;--> statement-breakpoint
ALTER TABLE `banners` ADD `primary_cta_icon` text;--> statement-breakpoint
ALTER TABLE `banners` ADD `secondary_cta_text` text;--> statement-breakpoint
ALTER TABLE `banners` ADD `secondary_cta_href` text;--> statement-breakpoint
ALTER TABLE `banners` DROP COLUMN `link_url`;--> statement-breakpoint
ALTER TABLE `banners` DROP COLUMN `created_at`;--> statement-breakpoint
ALTER TABLE `media` ADD `public_id` text;--> statement-breakpoint
ALTER TABLE `staff` ADD `title` text NOT NULL;--> statement-breakpoint
ALTER TABLE `staff` ADD `subject` text;--> statement-breakpoint
ALTER TABLE `staff` ADD `image_url` text NOT NULL;--> statement-breakpoint
ALTER TABLE `staff` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `staff` ADD `sort_order` integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE `staff` ADD `category` text DEFAULT 'Guru';--> statement-breakpoint
ALTER TABLE `staff` DROP COLUMN `nip`;--> statement-breakpoint
ALTER TABLE `staff` DROP COLUMN `position`;--> statement-breakpoint
ALTER TABLE `staff` DROP COLUMN `photo`;--> statement-breakpoint
ALTER TABLE `staff` DROP COLUMN `description`;