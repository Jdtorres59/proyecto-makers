-- Datos FICTICIOS que la consulta del pitch debe ignorar (se cargan después de pitch-modulo1-datos-de-prueba.sql).
-- NO se corre en Supabase. Con estas filas la salida de pitch-modulo1.sql no debe cambiar.
insert into auth.users (id, email) values ('f0000000-0000-4000-8000-00000000000f', 'fran@ejemplo.test');

insert into public.events (user_id, name, properties, created_at) values
  -- Tipos raros (cualquiera puede escribirlos en sus propias filas).
  ('a0000000-0000-4000-8000-00000000000a', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-c","aciertos":"seis","intentos":7,"segundos":100,"repetida":false}', '2026-12-09 10:00'),
  ('f0000000-0000-4000-8000-00000000000f', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":3,"intentos":4,"segundos":100,"repetida":"no"}', '2026-12-09 10:00'),
  ('f0000000-0000-4000-8000-00000000000f', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-b","aciertos":3,"intentos":4,"segundos":-5,"repetida":false}', '2026-12-09 10:01'),
  ('f0000000-0000-4000-8000-00000000000f', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-c","aciertos":9,"intentos":4,"segundos":60,"repetida":false}', '2026-12-09 10:02'),
  ('f0000000-0000-4000-8000-00000000000f', 'leccion_terminada', '{"modulo":"desprendible","leccion":["m1-d"],"aciertos":1,"intentos":1,"segundos":60,"repetida":false}', '2026-12-09 10:03'),
  ('f0000000-0000-4000-8000-00000000000f', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":"mucho","real":3312000}', '2026-12-09 10:04'),
  ('f0000000-0000-4000-8000-00000000000f', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":3000000,"real":null}', '2026-12-09 10:05'),
  ('f0000000-0000-4000-8000-00000000000f', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":3000000,"real":0}', '2026-12-09 10:06'),
  -- Duplicado: Caro termina m1-a otra vez con repetida false (otro teléfono, o un fallo de red y volver a abrir).
  -- Cuenta solo la primera (4 de 6, 420 s).
  ('c0000000-0000-4000-8000-00000000000c', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":6,"intentos":6,"segundos":9000,"repetida":false}', '2026-12-10 21:00');
