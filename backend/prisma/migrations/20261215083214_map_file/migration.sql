-- CreateTable
CREATE TABLE `scraped_maps` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `link` VARCHAR(400) NULL,
    `title` VARCHAR(200) NULL,
    `category` VARCHAR(100) NULL,
    `address` VARCHAR(300) NULL,
    `phone` VARCHAR(100) NULL,
    `link_wa` VARCHAR(150) NULL,
    `timestamp` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `map_file` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `path` VARCHAR(600) NOT NULL,
    `filename` VARCHAR(200) NOT NULL,
    `upload_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
