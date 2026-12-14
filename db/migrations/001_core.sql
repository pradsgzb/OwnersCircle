CREATE TABLE communities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL
);

CREATE TABLE members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES communities,
  name text NOT NULL,
  email text NOT NULL UNIQUE CHECK(email=lower(email)),
  password_hash text NOT NULL,
  role text NOT NULL CHECK(role IN ('owner','admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(community_id,id)
);

CREATE TABLE sessions (
  digest text PRIMARY KEY,
  member_id uuid NOT NULL REFERENCES members ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_expiry ON sessions(expires_at);

CREATE TABLE flats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES communities,
  label text NOT NULL CHECK(length(label) BETWEEN 1 AND 48),
  label_key text NOT NULL CHECK(length(label_key)>0),
  layout text NOT NULL DEFAULT 'Unspecified',
  furnishing text NOT NULL DEFAULT 'Unspecified',
  status text NOT NULL DEFAULT 'unlisted' CHECK(status IN
    ('ready','future','occupied','notice','negotiating','reserved','self','maintenance','paused','unlisted')),
  available_on date,
  rent_inr integer CHECK (rent_inr > 0),
  share_rent boolean NOT NULL DEFAULT false,
  inventory text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(community_id,label_key),
  UNIQUE(community_id,id),
  CHECK ((status IN ('future','notice')) = (available_on IS NOT NULL))
);

CREATE TABLE ownerships (
  community_id uuid NOT NULL,
  flat_id uuid NOT NULL,
  member_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (flat_id,member_id),
  FOREIGN KEY (community_id,flat_id) REFERENCES flats(community_id,id),
  FOREIGN KEY (community_id,member_id) REFERENCES members(community_id,id)
);
CREATE INDEX owners_by_member ON ownerships(member_id);

CREATE TABLE invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL,
  flat_id uuid NOT NULL,
  created_by uuid NOT NULL,
  recipient text NOT NULL,
  digest text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  claimed_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (community_id,flat_id) REFERENCES flats(community_id,id),
  FOREIGN KEY (community_id,created_by) REFERENCES members(community_id,id),
  CHECK (claimed_at IS NULL OR revoked_at IS NULL)
);
CREATE UNIQUE INDEX pending_per_flat ON invitations(flat_id)
WHERE claimed_at IS NULL AND revoked_at IS NULL;

CREATE TABLE availability_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  community_id uuid NOT NULL,
  flat_id uuid NOT NULL,
  changed_by uuid NOT NULL,
  status text NOT NULL,
  available_on date,
  changed_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (community_id,flat_id) REFERENCES flats(community_id,id),
  FOREIGN KEY (community_id,changed_by) REFERENCES members(community_id,id)
);

-- Requirements only. Do not add prospect contact data to this shared record.
CREATE TABLE leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL,
  author_id uuid NOT NULL,
  recipient_id uuid,
  layout text NOT NULL,
  budget_inr integer NOT NULL CHECK (budget_inr > 0),
  move_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  FOREIGN KEY (community_id,author_id) REFERENCES members(community_id,id),
  FOREIGN KEY (community_id,recipient_id) REFERENCES members(community_id,id)
);
CREATE INDEX leads_active ON leads(community_id,created_at DESC) WHERE closed_at IS NULL;
