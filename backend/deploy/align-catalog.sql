-- Ajuste puntual del catálogo existente. No elimina registros ni activa productos.
-- Ejecutar dentro de la base de BRAKSY tras generar un respaldo.
SET NAMES utf8mb4;
START TRANSACTION;

UPDATE products SET is_active = 0, updated_at = UTC_TIMESTAMP(6)
WHERE (codigo = 'BK-00002' AND producto = 'Pastillas de freno')
   OR (codigo = 'BK-00007' AND producto = 'Disco de freno')
   OR (codigo = 'BK-00012' AND producto = 'Cilindro de freno');

UPDATE products SET category_id = (SELECT id FROM categories WHERE name = 'Motor' LIMIT 1), updated_at = UTC_TIMESTAMP(6)
WHERE (codigo = 'BK-00017' AND producto = 'Bomba de agua')
   OR (codigo = 'BK-00018' AND producto = 'Correa de distribución');

UPDATE categories SET is_active = 0, updated_at = UTC_TIMESTAMP(6)
WHERE name = 'Sistema de frenos';

INSERT INTO categories (name, description, is_active, created_at)
SELECT 'Embrague', 'Repuestos y componentes de embrague.', 1, UTC_TIMESTAMP(6)
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Embrague');
INSERT INTO categories (name, description, is_active, created_at)
SELECT 'Caja de cambios', 'Repuestos y componentes de caja de cambios.', 1, UTC_TIMESTAMP(6)
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Caja de cambios');
INSERT INTO categories (name, description, is_active, created_at)
SELECT 'Diferencial', 'Repuestos y componentes de diferencial.', 1, UTC_TIMESTAMP(6)
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Diferencial');

UPDATE products SET category_id = (SELECT id FROM categories WHERE name = 'Embrague' LIMIT 1), updated_at = UTC_TIMESTAMP(6)
WHERE codigo = 'BK-00004' AND producto = 'Kit de embrague';
UPDATE products SET category_id = (SELECT id FROM categories WHERE name = 'Caja de cambios' LIMIT 1), updated_at = UTC_TIMESTAMP(6)
WHERE codigo = 'BK-00009' AND producto = 'Rodamiento de caja';

-- Conserva imágenes y cualquier personalización del usuario.
UPDATE site_settings
SET page_content_json = JSON_SET(page_content_json,
    '$.companyPhotos[0].alt', 'Composición ilustrativa de repuestos para transporte liviano y pesado',
    '$.companyPhotos[0].caption', 'Repuestos para tu vehículo'), updated_at = UTC_TIMESTAMP(6)
WHERE JSON_UNQUOTE(JSON_EXTRACT(page_content_json, '$.companyPhotos[0].id')) = 'parts'
  AND JSON_UNQUOTE(JSON_EXTRACT(page_content_json, '$.companyPhotos[0].caption')) LIKE 'Motor, frenos%';

COMMIT;
