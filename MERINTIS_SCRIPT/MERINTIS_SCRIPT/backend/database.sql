-- MERINTIS — Komunitas Pengusaha & Pelatihan B2B
-- Blueprint Skema Database Relasional (MySQL 8+)

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('member', 'admin', 'super_admin') NOT NULL DEFAULT 'member',
  status ENUM('active', 'suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE member_profiles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  city VARCHAR(100) NOT NULL,
  sector VARCHAR(100) NOT NULL,
  business_scale ENUM('UMKM / Rintisan', 'Berkembang (CV/PT)', 'Mapan / Nasional') NOT NULL DEFAULT 'UMKM / Rintisan',
  collab_goal ENUM(
    'Cari Supplier / Vendor',
    'Cari Distributor / Reseller',
    'Cari Klien B2B',
    'Partner Proyek / JV'
  ) NOT NULL DEFAULT 'Cari Klien B2B',
  offers_summary TEXT,
  needs_summary TEXT,
  training_batch VARCHAR(100) NULL,
  phone_whatsapp VARCHAR(30) NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_member_profiles_sector_city (sector, city),
  CONSTRAINT fk_member_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE businesses (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  name VARCHAR(150) NOT NULL,
  entity_name VARCHAR(180) NULL,
  sector VARCHAR(100) NOT NULL,
  business_scale ENUM('UMKM / Rintisan', 'Berkembang (CV/PT)', 'Mapan / Nasional') NOT NULL DEFAULT 'UMKM / Rintisan',
  city VARCHAR(100) NOT NULL,
  description TEXT,
  offers_summary TEXT,
  needs_summary TEXT,
  website_url VARCHAR(255) NULL,
  is_circle_partner BOOLEAN NOT NULL DEFAULT FALSE,
  is_official_pt_cv BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_businesses_sector_city (sector, city),
  CONSTRAINT fk_businesses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE b2b_opportunities (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  business_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  type ENUM('need', 'offer') NOT NULL,
  title VARCHAR(180) NOT NULL,
  sector VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  budget_range VARCHAR(100) NULL,
  city VARCHAR(100) NULL,
  status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_b2b_opportunities_status_type (status, type, sector),
  CONSTRAINT fk_b2b_opportunities_business FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  CONSTRAINT fk_b2b_opportunities_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE collab_requests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  sender_id BIGINT NOT NULL,
  recipient_id BIGINT NOT NULL,
  collab_goal ENUM(
    'Cari Supplier / Vendor',
    'Cari Distributor / Reseller',
    'Cari Klien B2B',
    'Partner Proyek / JV'
  ) NOT NULL,
  proposed_scheme ENUM(
    'Pengadaan / Beli Putus',
    'Reseller / Distribusi',
    'Bagi Hasil / Joint Venture',
    'Jasa / Retainer B2B'
  ) NOT NULL,
  proposal_summary TEXT NOT NULL,
  catalog_url VARCHAR(255) NULL,
  status ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'pending',
  feedback_note TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_collab_requests_recipient_status (recipient_id, status),
  INDEX idx_collab_requests_sender_status (sender_id, status),
  CONSTRAINT fk_collab_requests_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_collab_requests_recipient FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE training_events (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  event_category ENUM('pelatihan', 'business_matching', 'kopdar') NOT NULL DEFAULT 'pelatihan',
  format ENUM('offline', 'online') NOT NULL DEFAULT 'offline',
  batch_name VARCHAR(120) NULL,
  city VARCHAR(100) NOT NULL,
  location VARCHAR(255) NOT NULL,
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NULL,
  capacity INT UNSIGNED NOT NULL DEFAULT 50,
  is_member_only BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('draft', 'published', 'completed') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_training_events_category_city (event_category, city, starts_at)
);

CREATE TABLE event_rsvps (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  event_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  status ENUM('registered', 'checked_in', 'cancelled') NOT NULL DEFAULT 'registered',
  checked_in_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_event_rsvps_event_user (event_id, user_id),
  CONSTRAINT fk_event_rsvps_event FOREIGN KEY (event_id) REFERENCES training_events(id) ON DELETE CASCADE,
  CONSTRAINT fk_event_rsvps_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE partnerships (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NULL,
  type ENUM('sponsor', 'venue', 'media', 'mentor') NOT NULL,
  brand_name VARCHAR(150) NOT NULL,
  pic_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  whatsapp VARCHAR(30) NOT NULL,
  city VARCHAR(100) NULL,
  social_url VARCHAR(255) NULL,
  notes TEXT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_partnerships_type_status (type, status),
  CONSTRAINT fk_partnerships_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
