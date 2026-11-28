-- Project inquiry leads from the cinematic hero WhatsApp contact form.
-- Attachments JSON: [{ "name": string, "url": string, "size": number, "type": string }]

CREATE TABLE IF NOT EXISTS project_inquiries (
  id TEXT PRIMARY KEY NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  project_title TEXT NOT NULL,
  description TEXT NOT NULL,
  attachments TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS project_inquiries_created_at_idx
  ON project_inquiries (created_at DESC);
