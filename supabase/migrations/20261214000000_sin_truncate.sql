-- TRUNCATE salta RLS: con él, cualquiera con sesión (o anon) podía vaciar una tabla entera de las de antes.
-- La app no lo usa y la API escribe con la llave secreta y borra fila por fila, así que nada se rompe.
-- Las tablas de gamificación y del reto ya nacieron sin él; medals lo perdió en 20261213000000_reto_y_checklists.
revoke truncate on
  public.profiles,
  public.consents,
  public.documents,
  public.ai_runs,
  public.ai_feedback,
  public.events,
  public.financial_profiles,
  public.debts,
  public.document_readings,
  public.lesson_progress,
  public.decisions
from anon, authenticated;
