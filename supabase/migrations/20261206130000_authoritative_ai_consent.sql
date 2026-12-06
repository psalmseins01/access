REVOKE INSERT ON TABLE public.ai_processing_consents FROM authenticated;
REVOKE INSERT (user_id, processing_type, provider, granted_at)
  ON TABLE public.ai_processing_consents FROM authenticated;

CREATE OR REPLACE FUNCTION public.grant_ai_processing_consent(p_processing_type text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_consent_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF p_processing_type IS NULL OR p_processing_type NOT IN ('transcription', 'translation', 'transliteration') THEN
    RAISE EXCEPTION 'Invalid processing type' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.ai_processing_consents (user_id, processing_type)
  VALUES (auth.uid(), p_processing_type)
  RETURNING id INTO v_consent_id;

  RETURN v_consent_id;
END;
$$;

REVOKE ALL ON FUNCTION public.grant_ai_processing_consent(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grant_ai_processing_consent(text) TO authenticated;
