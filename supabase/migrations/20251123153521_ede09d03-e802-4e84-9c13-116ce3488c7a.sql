-- Create storage bucket for news images
INSERT INTO storage.buckets (id, name, public)
VALUES ('news-images', 'news-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for news images bucket
CREATE POLICY "Allow authenticated users to upload news images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'news-images');

CREATE POLICY "Allow public to view news images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'news-images');

CREATE POLICY "Allow authenticated users to update their news images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'news-images');

CREATE POLICY "Allow authenticated users to delete news images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'news-images');