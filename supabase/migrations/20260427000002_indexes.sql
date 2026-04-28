-- Furunes — Fase 1: indekser
-- (Søke-spesifikke GIN-indekser legges til i Fase 7.)

-- Områder og medlemskap
create index idx_area_members_user on area_members(user_id);
create index idx_area_members_area on area_members(area_id);
create index idx_invitations_token on area_invitations(token);
create index idx_invitations_email on area_invitations(email);

-- Prosjekter og sprinter
create index idx_projects_area on projects(area_id);
create index idx_projects_parent on projects(parent_id);
create index idx_sprints_area on sprints(area_id);

-- Oppgaver
create index idx_tasks_project on tasks(project_id);
create index idx_tasks_sprint on tasks(sprint_id);
create index idx_tasks_assigned on tasks(assigned_to);
create index idx_tasks_status on tasks(status);

-- Filer, bilder og budsjett
create index idx_files_project on files(project_id);
create index idx_files_task on files(task_id);
create index idx_photos_project on photos(project_id);
create index idx_photos_task on photos(task_id);
create index idx_budget_project on budget_items(project_id);
