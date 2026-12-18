ALTER TABLE public.records DROP CONSTRAINT records_memo_length;
ALTER TABLE public.records ADD CONSTRAINT records_memo_length CHECK (memo IS NULL OR char_length(memo) <= 10000);
