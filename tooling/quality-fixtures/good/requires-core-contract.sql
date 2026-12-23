-- requires-core-contract: 1
-- Messages keep their author as a person id; names are read from core.people (ADR-10).
create table if not exists workplace.sample_messages (
  id uuid primary key,
  person_id uuid not null
);
