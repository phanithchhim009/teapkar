-- Raise the upload cap to 100MB for every file type (cover backgrounds, photos, music and video).
-- createUpload checks the same limit before handing out a signed upload URL.
-- Only the bucket setting changes; no event or guest data is touched.

update storage.buckets
   set file_size_limit = 100 * 1024 * 1024
 where id = 'media';
