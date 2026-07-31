-- ============================================================
-- Seed: Default admin account
-- Login email: admin@princeac.com
-- Login password: Admin@098
-- (Change this password after first login in production!)
-- ============================================================

USE prince_ac;

INSERT INTO admins (full_name, email_address, password_hash, role) VALUES
('Prince AC Admin', 'admin@princeac.com', '$2y$10$WdXX8fFEhYlUJsCJB5NUcuggpEkrlxCKExaDu6tMUg5Ic6pFq23N2', 'admin');
