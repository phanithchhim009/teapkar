-- Photos, cover backgrounds and music allow 30MB; videos allow 50MB. createUpload checks the per-type limit
-- before handing out a signed upload URL; the bucket enforces the overall cap, so it matches the video limit.
-- 50MB is also the most Supabase's Free plan accepts per file. Only the bucket setting changes.

update storage.buckets
   set file_size_limit = 50 * 1024 * 1024
 where id = 'media';
