-- Autor: Nicholas Bruno Pimentel
-- Data: 30/11/2026
-- Hora: 20:27
-- Cartão Jira: KAN-171, KAN-181
-- Título: Banner leva à página "Como funciona"
-- Objetivo: Trocar o destino do botão "Saiba mais" do banner inicial, que abria a central de ajuda.
-- Decisões: Só muda o banner criado na V35 que ainda está como veio (mesmo título, botão e link, sem alteração pela
--           equipe).

UPDATE banner_institucional
   SET link = '/como-funciona', atualizado_em = now()
 WHERE tipo = 'BANNER'
   AND titulo = 'Empresas que inspiram. Investidores que'
   AND botao = 'Saiba mais'
   AND link = '/ajuda'
   AND atualizado_por IS NULL;
