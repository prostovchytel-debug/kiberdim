-- Daily cleanup of notification-only records, UTC.
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
revoke execute on function public.kd_notification_cleanup() from service_role;
select cron.schedule('kd-notification-cleanup','15 3 * * *','select public.kd_notification_cleanup();');
