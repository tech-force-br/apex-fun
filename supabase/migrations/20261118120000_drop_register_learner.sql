-- Signup sends the Confirm signup code and waits for it. Specs: specs/12-data-model.md
-- auth.signUp creates the unconfirmed user. The old function inserted a
-- confirmed user and skipped that email.

drop function if exists public.register_learner(text, text, text, text, text);

drop table if exists private.signup_gate;
