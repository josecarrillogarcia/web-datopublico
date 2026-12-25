-- Create estudios table if it doesn't exist
CREATE TABLE IF NOT EXISTS estudios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    content TEXT,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    image_url TEXT,
    category TEXT,
    pdf_url TEXT,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Este archivo insertaba noticias y estudios de ejemplo como publicados.
-- Se quitaron: no se publica contenido inventado como si fuera real.
