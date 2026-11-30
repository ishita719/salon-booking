-- Text/WhatsApp reminders: remember when the reminder for an appointment went out.
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz;
CREATE INDEX IF NOT EXISTS appointments_reminder_idx ON appointments (date) WHERE reminder_sent_at IS NULL;
