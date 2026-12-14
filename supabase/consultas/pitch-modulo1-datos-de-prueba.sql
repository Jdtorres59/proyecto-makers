-- Datos FICTICIOS para probar pitch-modulo1.sql en un Postgres local (ver docs/arquitectura/estado.md, issue #10).
-- NO se corre en Supabase: crea usuarios en auth.users. Personas, ids de lección y montos son inventados.
--
-- Lo que la consulta debe dar con estos datos (módulo `desprendible`):
--   empezaron 4 (Ana, Beto, Caro, Dani), terminaron 3 (Caro no), 75 %; 7 lecciones primera vez (el repaso de Beto
--   y la lección de prueba de Eli no cuentan); aciertos 41 de 49 (5,9 por lección, 83,7 %); mediana 3,5 minutos
--   (210 s) y promedio 4,0; predicciones 4 en 1 lección (la segunda predicción de Dani no cuenta): diferencia
--   −262.000 y −7,9 %, desfase 356.000 y 10,7 %, 3 predijeron menos.
-- Después, pitch-modulo1-datos-raros.sql agrega filas con tipos raros y un duplicado: la salida no debe cambiar.
insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-00000000000a', 'ana@ejemplo.test'),
  ('b0000000-0000-4000-8000-00000000000b', 'beto@ejemplo.test'),
  ('c0000000-0000-4000-8000-00000000000c', 'caro@ejemplo.test'),
  ('d0000000-0000-4000-8000-00000000000d', 'dani@ejemplo.test'),
  ('e0000000-0000-4000-8000-00000000000e', 'eli@ejemplo.test');

insert into public.events (user_id, name, properties, created_at) values
  -- Ana: las dos lecciones y el módulo; creía que le llegaba menos.
  ('a0000000-0000-4000-8000-00000000000a', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":2900000,"real":3312000}', '2026-12-01 10:01'),
  ('a0000000-0000-4000-8000-00000000000a', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":6,"intentos":7,"segundos":210,"repetida":false}', '2026-12-01 10:04'),
  ('a0000000-0000-4000-8000-00000000000a', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-b","aciertos":5,"intentos":6,"segundos":180,"repetida":false}', '2026-12-02 19:30'),
  ('a0000000-0000-4000-8000-00000000000a', 'modulo_terminado', '{"modulo":"desprendible"}', '2026-12-02 19:30'),
  -- Beto: creía que le llegaba más; repasa una lección (no cuenta en aciertos).
  ('b0000000-0000-4000-8000-00000000000b', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":3500000,"real":3312000}', '2026-12-03 08:00'),
  ('b0000000-0000-4000-8000-00000000000b', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":5,"intentos":8,"segundos":300,"repetida":false}', '2026-12-03 08:05'),
  ('b0000000-0000-4000-8000-00000000000b', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-b","aciertos":6,"intentos":7,"segundos":240,"repetida":false}', '2026-12-03 08:10'),
  ('b0000000-0000-4000-8000-00000000000b', 'modulo_terminado', '{"modulo":"desprendible"}', '2026-12-03 08:10'),
  ('b0000000-0000-4000-8000-00000000000b', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":8,"intentos":8,"segundos":90,"repetida":true}', '2026-12-04 08:00'),
  -- Caro: una lección y se fue; la que más lejos quedó.
  ('c0000000-0000-4000-8000-00000000000c', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":2500000,"real":3312000}', '2026-12-05 21:00'),
  ('c0000000-0000-4000-8000-00000000000c', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":4,"intentos":6,"segundos":420,"repetida":false}', '2026-12-05 21:07'),
  -- Dani: casi exacto; una segunda predicción (repaso) no cuenta.
  ('d0000000-0000-4000-8000-00000000000d', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":3300000,"real":3312000}', '2026-12-06 12:00'),
  ('d0000000-0000-4000-8000-00000000000d', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-a","aciertos":7,"intentos":7,"segundos":150,"repetida":false}', '2026-12-06 12:03'),
  ('d0000000-0000-4000-8000-00000000000d', 'leccion_terminada', '{"modulo":"desprendible","leccion":"m1-b","aciertos":8,"intentos":8,"segundos":200,"repetida":false}', '2026-12-06 12:08'),
  ('d0000000-0000-4000-8000-00000000000d', 'modulo_terminado', '{"modulo":"desprendible"}', '2026-12-06 12:08'),
  ('d0000000-0000-4000-8000-00000000000d', 'prediccion_neto', '{"modulo":"desprendible","leccion":"m1-a","predicho":3312000,"real":3312000}', '2026-12-07 12:00'),
  -- Eli: solo el Módulo 0 y la lección de prueba de desarrollo: no cuenta para el Módulo 1.
  ('e0000000-0000-4000-8000-00000000000e', 'leccion_terminada', '{"modulo":"lo-basico","leccion":"m0-flujo","aciertos":3,"intentos":4,"segundos":120,"repetida":false}', '2026-12-08 09:00'),
  ('e0000000-0000-4000-8000-00000000000e', 'modulo0_saltado', '{"leccion":"m0-necesidad-gusto"}', '2026-12-08 09:05'),
  ('e0000000-0000-4000-8000-00000000000e', 'leccion_terminada', '{"modulo":"prueba","leccion":"prueba","aciertos":9,"intentos":9,"segundos":60,"repetida":false}', '2026-12-08 09:10'),
  ('e0000000-0000-4000-8000-00000000000e', 'prediccion_neto', '{"modulo":"prueba","leccion":"prueba","predicho":1000000,"real":3312000}', '2026-12-08 09:10');
