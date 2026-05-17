ALTER TABLE `doctors` MODIFY COLUMN `consultationFee` decimal(10,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `invoiceItems` MODIFY COLUMN `unitPrice` decimal(10,2) NOT NULL DEFAULT '0';--> statement-breakpoint
ALTER TABLE `invoiceItems` MODIFY COLUMN `amount` decimal(12,2) NOT NULL DEFAULT '0';--> statement-breakpoint
ALTER TABLE `invoices` MODIFY COLUMN `subtotal` decimal(12,2) NOT NULL DEFAULT '0';--> statement-breakpoint
ALTER TABLE `invoices` MODIFY COLUMN `tax` decimal(12,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `invoices` MODIFY COLUMN `total` decimal(12,2) NOT NULL DEFAULT '0';--> statement-breakpoint
ALTER TABLE `medicines` MODIFY COLUMN `price` decimal(10,2) NOT NULL DEFAULT '0';