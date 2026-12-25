-- Duración de las partidas para la sección «Últimas partidas».
-- Pega esto entero en Supabase > SQL Editor > Run (solo hace falta una vez).
-- No borra nada. Sin esto la sección funciona igual, pero no enseña cuánto duró cada partida.
-- Las partidas nuevas la guardan al descargarse; las más recientes ya guardadas se completan solas al actualizar.
alter table matches add column if not exists duration int; -- segundos (0 = Riot ya no tiene el dato)
