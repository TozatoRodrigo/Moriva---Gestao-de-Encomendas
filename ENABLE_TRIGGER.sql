-- ========================================
-- HABILITAR TRIGGER (Execute DEPOIS que signup funcionar)
-- ========================================

-- Recriar o trigger para criar subscription automaticamente
DROP TRIGGER IF EXISTS create_user_subscription_trigger ON auth.users;
CREATE TRIGGER create_user_subscription_trigger
AFTER INSERT ON auth.users
FOR EACH ROW 
EXECUTE FUNCTION create_free_subscription_for_new_user();

