-- Pause only Dusker's jobs; retain history and secrets for troubleshooting.
select cron.alter_job(job_id := jobid, active := false)
from cron.job where jobname in ('dusker-delivery-retries','dusker-retention-cleanup');
