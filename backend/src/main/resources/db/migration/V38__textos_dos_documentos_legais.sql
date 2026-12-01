-- Autor: Nicholas Bruno Pimentel
-- Data: 30/11/2026
-- Hora: 20:40
-- Cartão Jira: KAN-92, KAN-63, KAN-93
-- Título: Textos completos dos documentos legais
-- Objetivo: Publicar a redação completa dos termos, das políticas e dos avisos, incluindo a Política de Publicidade.
-- Decisões: Cada texto entra como uma versão nova; as anteriores continuam no histórico, porque há aceites ligados a
--           elas. Termos de Uso e Política de Privacidade pedem novo aceite no próximo acesso; o Termo de
--           Confidencialidade, antes do próximo acesso ao Nível 2. Os prazos seguem os parâmetros do sistema: ao mudar
--           um deles, publique uma versão nova do documento. Marcação lida pela página: "## " abre uma seção, "- " é
--           item de lista, "> " é o resumo e "|" separa as colunas de uma tabela.

INSERT INTO documento_legal (id, tipo, versao, titulo, conteudo, vigente_desde, publicado_em)
SELECT gen_random_uuid(), novo.tipo,
       (SELECT COALESCE(MAX(d.versao), 0) + 1 FROM documento_legal d WHERE d.tipo = novo.tipo),
       novo.titulo, novo.conteudo, TIMESTAMPTZ '2026-11-30T03:00:00Z', TIMESTAMPTZ '2026-11-30T03:00:00Z'
FROM (VALUES
('TERMOS_DE_USO', 'Termos de Uso', $doc$> O Orbit Hub aproxima startups e investidores, mas não vende, não recomenda e não garante investimentos. Use dados verdadeiros, respeite as outras pessoas e proteja as informações confidenciais.

## 1. Aceitação e definições
1.1. Estes Termos de Uso regulam o acesso ao Orbit Hub e o uso dos seus serviços. Ao criar a conta e registrar o aceite, você concorda com estes Termos. A Política de Privacidade explica como tratamos os seus dados pessoais.

1.2. Nestes Termos:
- Plataforma: o Orbit Hub, incluindo o site, o catálogo, as mensagens, a agenda e o Data Room.
- Empreendedor: pessoa que cadastra ou administra uma startup.
- Investidor: pessoa ou organização que procura oportunidades ligadas à sua tese de investimento.
- Match: conexão formada quando a startup aceita o interesse de um investidor.
- Nível 2: informações confidenciais que a startup libera a investidores específicos.

## 2. O que o Orbit Hub faz e não faz
2.1. A plataforma permite apresentar startups, encontrar oportunidades, manifestar interesse, conversar, agendar reuniões e compartilhar informações de forma controlada.

2.2. O Orbit Hub não:
- intermedeia, distribui nem realiza oferta pública de valores mobiliários;
- atua como corretora, consultoria de investimento, instituição financeira ou plataforma eletrônica de investimento participativo;
- recebe, guarda ou transfere valores destinados a investimentos;
- recomenda investimentos nem garante rentabilidade, captação ou resultado;
- representa as partes nas negociações.

2.3. É proibido usar a plataforma para fazer oferta pública de valores mobiliários em desacordo com a Lei nº 6.385/1976, a Resolução CVM nº 88/2022 ou outras normas aplicáveis. Quem negocia é responsável por verificar e cumprir as regras da operação.

## 3. Cadastro e segurança da conta
3.1. Para usar a plataforma, você precisa ter pelo menos 18 anos e capacidade civil. Quem age em nome de uma empresa ou organização declara ter poderes para isso.

3.2. Você se compromete a:
- informar dados verdadeiros e mantê-los atualizados;
- proteger a sua senha e não compartilhar o acesso;
- avisar o atendimento se suspeitar de uso indevido da conta.

3.3. A conta é pessoal. Por segurança, podemos bloquear temporariamente as tentativas de acesso e pedir que você confirme a sua identidade.

## 4. Verificação e curadoria
4.1. O selo de verificação indica que a equipe analisou os documentos exigidos naquele momento. Ele tem prazo de validade e pode ser retirado. O selo não é garantia de idoneidade, capacidade financeira ou qualidade do negócio.

4.2. A curadoria avalia se a apresentação segue as regras de publicação. Ela não substitui auditoria, avaliação financeira ou análise jurídica da startup.

4.3. A recusa da verificação ou da curadoria pode ser contestada pelo recurso disponível na plataforma, dentro do prazo informado.

## 5. Responsabilidades do empreendedor
5.1. Ao publicar uma startup, o empreendedor declara que tem autorização para representá-la e que as informações são verdadeiras, atuais e não induzem a erro.

5.2. O empreendedor decide o que é público e o que é confidencial, dentro das opções da plataforma. Ele também deve respeitar os direitos de sócios, clientes, parceiros e outros terceiros.

5.3. Projeções e estimativas devem deixar claras as suas premissas e não podem ser apresentadas como promessa de resultado.

## 6. Responsabilidades do investidor
6.1. O investidor deve analisar a oportunidade por conta própria, incluindo os aspectos jurídicos, contábeis, fiscais e financeiros. Se precisar, deve procurar profissionais habilitados.

6.2. Investir em startups envolve risco alto. Pode haver perda total do valor investido, falta de liquidez, diluição da participação e ausência de lucros.

6.3. O investidor só pode usar informações confidenciais para avaliar a oportunidade, conforme o Termo de Confidencialidade.

## 7. Interesse, Match e rodadas
7.1. Manifestar interesse, formar um Match, participar de uma reunião ou registrar uma intenção na rodada não cria, por si só, obrigação de investir, captar, vender participação ou assinar contrato.

7.2. Qualquer investimento depende de documentos próprios, negociados e assinados pelas partes fora da plataforma. Os registros de rodadas feitos no Orbit Hub servem apenas para acompanhamento.

## 8. Conteúdo e propriedade intelectual
8.1. Você continua sendo titular do conteúdo que publica. Durante o uso do serviço, você nos dá uma licença gratuita, limitada e não exclusiva para hospedar, adaptar o formato e exibir esse conteúdo. A licença só permite operar a plataforma e respeita as regras de visibilidade que você escolher.

8.2. A licença termina quando o conteúdo é removido, exceto nas cópias que precisarem ser guardadas por lei, segurança ou exercício de direitos. O conteúdo confidencial segue também o Termo de Confidencialidade.

8.3. A marca, o código, o design e os demais elementos do Orbit Hub são protegidos por lei. Estes Termos não transferem direitos sobre eles.

## 9. Condutas proibidas
9.1. É proibido:
- cometer fraude, usar identidade falsa ou publicar informação enganosa;
- praticar assédio, ameaça, discriminação ou qualquer conduta ilegal;
- divulgar informações confidenciais ou dados pessoais sem autorização;
- enviar spam ou propaganda indevida;
- tentar burlar a segurança, acessar dados sem permissão ou prejudicar o funcionamento do serviço;
- copiar dados da plataforma em massa ou por meios automatizados sem autorização;
- violar direitos de propriedade intelectual.

9.2. As violações são tratadas conforme a Política de Moderação, que explica as medidas possíveis e como recorrer.

## 10. Disponibilidade e responsabilidade
10.1. Buscamos manter a plataforma segura e disponível, mas pode haver interrupções para manutenção, por falhas técnicas ou por fatores fora do nosso controle.

10.2. O Orbit Hub não é parte das negociações entre usuários e não responde pelas decisões de investimento nem pelo descumprimento de acordos feitos entre eles, nos limites da lei.

10.3. Nada nestes Termos exclui responsabilidades ou direitos que não possam ser afastados por lei, incluindo os previstos no Código de Defesa do Consumidor, no Marco Civil da Internet e na Lei Geral de Proteção de Dados, quando aplicáveis.

## 11. Encerramento da conta
11.1. Você pode pedir a exclusão da conta nas configurações. Se for o único administrador de uma startup ou organização com outros membros, precisará transferir a administração antes.

11.2. Uma conta sem acesso por 12 meses recebe um aviso. Se continuar sem acesso nos 30 dias seguintes, poderá ser desativada.

11.3. Algumas obrigações continuam valendo depois do encerramento, como as de confidencialidade. Os dados são tratados conforme a Política de Privacidade.

## 12. Mudanças nestes Termos
12.1. Podemos atualizar estes Termos quando houver mudanças no serviço ou na lei. As versões anteriores ficam disponíveis para consulta.

12.2. Quando uma nova versão entrar em vigor, pediremos o seu aceite no próximo acesso. Se não concordar, você não poderá continuar usando as áreas que dependem do aceite, mas ainda poderá exercer os seus direitos sobre a conta e os seus dados.

## 13. Lei aplicável e contato
13.1. Estes Termos seguem as leis do Brasil. Conflitos podem ser levados ao foro definido em lei, e fica garantido ao consumidor o direito de escolher o foro do seu domicílio.

13.2. Se uma cláusula for considerada inválida, as demais continuam valendo. Deixar de exigir um direito em uma situação não significa renunciar a ele.

13.3. Para tirar dúvidas ou pedir suporte, use a Central de ajuda.$doc$),

('POLITICA_DE_PRIVACIDADE', 'Política de Privacidade', $doc$> Usamos os seus dados para operar o Orbit Hub, proteger as contas e conectar as pessoas. Não vendemos dados pessoais. Você pode acessar, corrigir e levar seus dados para outro serviço, ou pedir a exclusão deles.

## 1. A quem esta política se aplica
1.1. Esta Política explica como o Orbit Hub trata dados pessoais de visitantes, usuários, representantes de organizações e pessoas que entram em contato com o atendimento. Ela segue a Lei Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018) e o Marco Civil da Internet (Lei nº 12.965/2014).

1.2. O Orbit Hub é o controlador dos dados usados para operar a plataforma. Quem recebe informações de outro usuário e as usa para fins próprios responde por esse uso.

## 2. Dados que tratamos
| Categoria | Exemplos |
| Conta | Nome, e-mail, papéis na plataforma, senha protegida por hash e registros de aceite |
| Perfil e preferências | Tese de investimento, interesses, perfil de risco, favoritos e visualizações |
| Startups e organizações | Dados dos representantes, vínculos e informações enviadas pelos usuários |
| Verificação | Documentos enviados, resultado da análise e validade do selo |
| Interações | Conexões, mensagens, reuniões, rodadas e acessos ao Nível 2 |
| Atendimento e moderação | Pedidos, denúncias, evidências, decisões e recursos |
| Segurança | Registros de acesso, sessões e ações realizadas, para prevenir abusos e investigar incidentes |

2.1. Recebemos os dados de você, de outros usuários (como em convites ou denúncias) e do próprio uso da plataforma.

2.2. Não publique dados pessoais sensíveis nem dados de outras pessoas sem necessidade e sem uma base legal.

## 3. Para que usamos os dados e em que nos baseamos
| Finalidade | Base legal na LGPD |
| Criar a conta e oferecer os recursos da plataforma | Execução de contrato e procedimentos preliminares (art. 7º, V) |
| Personalizar a seleção conforme a sua tese e as suas preferências | Execução de contrato (art. 7º, V) |
| Verificar identidades e vínculos, prevenir fraudes e proteger a plataforma | Legítimo interesse (art. 7º, IX) e exercício regular de direitos (art. 7º, VI) |
| Analisar denúncias, aplicar sanções e julgar recursos | Legítimo interesse (art. 7º, IX) e exercício regular de direitos (art. 7º, VI) |
| Guardar registros e atender autoridades | Cumprimento de obrigação legal ou regulatória (art. 7º, II) |
| Realizar tratamentos opcionais informados no momento da coleta | Consentimento (art. 7º, I), que pode ser revogado |

3.1. Quando usamos o legítimo interesse, consideramos a necessidade do tratamento e os seus direitos. Se algum documento tiver dados sensíveis, o tratamento seguirá também as hipóteses do art. 11 da LGPD.

## 4. Seleção personalizada
4.1. A ordem das oportunidades considera a sua tese e critérios como segmento, maturidade e localização. A plataforma mostra quais critérios combinaram. Essa seleção não avalia a qualidade da startup e não é uma recomendação de investimento.

4.2. Você pode mudar as suas preferências e pedir informações sobre os critérios usados. Se uma decisão tomada somente de forma automatizada afetar os seus interesses, você pode pedir a revisão dela, conforme o art. 20 da LGPD.

## 5. Com quem compartilhamos
5.1. Podemos compartilhar os dados necessários com:
- outros usuários, conforme as regras de visibilidade e as suas ações na plataforma;
- investidores autorizados, no caso das informações do Nível 2;
- fornecedores que prestam serviços como hospedagem, armazenamento e envio de e-mails;
- autoridades, por obrigação legal ou ordem válida;
- consultores jurídicos ou outros responsáveis pela defesa de direitos, quando necessário.

5.2. Não vendemos dados pessoais. O denunciante não é identificado para a pessoa denunciada, salvo se houver obrigação legal ou ordem de autoridade competente.

5.3. As páginas carregam fontes do Google Fonts. Para entregar esses arquivos, o Google recebe dados técnicos da conexão, como o endereço IP e informações do navegador.

## 6. Transferência internacional
6.1. Alguns fornecedores podem tratar dados fora do Brasil. Nesses casos, a transferência deve seguir os arts. 33 a 36 da LGPD e as normas da Autoridade Nacional de Proteção de Dados (ANPD).

## 7. Cookies e armazenamento no navegador
7.1. Usamos recursos necessários para manter a sessão e proteger o acesso. O armazenamento local do navegador também guarda preferências, como o tema, o menu e a forma de ver o catálogo.

7.2. Não usamos cookies de publicidade. Você pode apagar esses dados no navegador, mas talvez precise entrar de novo e refazer as suas escolhas.

## 8. Por quanto tempo guardamos
| Dado | Prazo e tratamento |
| Cadastro não confirmado | 7 dias; depois, a conta é anonimizada |
| Links de e-mail e sessões vencidos | Excluídos 30 dias após o vencimento |
| Histórico de visualizações do catálogo | 12 meses |
| Notificações | 180 dias |
| Documentos de verificação | Enquanto forem necessários à verificação e durante o prazo de guarda de 6 meses |
| Chamados fechados | 24 meses; depois, texto e contato são anonimizados |
| Denúncias de casos decididos | 60 meses; depois, texto e evidências são anonimizados |
| Conta excluída | É anonimizada; registros restritos são guardados por até 60 meses |
| Registros de acesso e trilha de auditoria | Pelo prazo exigido em lei e enquanto forem necessários à segurança e ao exercício de direitos |

8.1. Uma obrigação legal, uma ordem de autoridade ou a defesa de direitos pode exigir um prazo maior. Nesse caso, o uso dos dados fica restrito a essa finalidade. Os demais dados são mantidos enquanto forem necessários para as finalidades desta Política.

## 9. Seus direitos
9.1. Você pode pedir:
- a confirmação de que tratamos os seus dados e o acesso a eles;
- a correção de dados incompletos, errados ou desatualizados;
- a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados de forma irregular;
- a portabilidade dos dados, conforme as normas aplicáveis;
- informações sobre o compartilhamento dos dados;
- informações sobre a possibilidade de não dar consentimento e as consequências dessa escolha;
- a revogação do consentimento e a eliminação dos dados tratados com base nele, respeitadas as exceções legais;
- a oposição a um tratamento irregular e a revisão de decisões automatizadas, quando couber.

9.2. Faça o pedido na área de privacidade da sua conta. Para proteger os seus dados, pedimos a sua senha. Você pode baixar uma cópia dos dados na hora; os demais pedidos são respondidos em até 15 dias, salvo se a lei definir outro prazo. Se não conseguir entrar na conta, use a Central de ajuda.

9.3. Alguns dados podem precisar ser guardados mesmo após um pedido de eliminação. Se isso acontecer, explicaremos o motivo. Você também pode apresentar uma reclamação à ANPD.

## 10. Segurança e incidentes
10.1. Adotamos medidas técnicas e administrativas, como senha protegida por hash, controle de acesso, registros de auditoria e links temporários para documentos confidenciais. Nenhum sistema é totalmente livre de riscos.

10.2. Se houver um incidente com risco ou dano relevante aos titulares, faremos a comunicação à ANPD e às pessoas afetadas em até 3 dias úteis, contados conforme a regulamentação aplicável.

## 11. Menores de idade
11.1. A plataforma é destinada a pessoas com 18 anos ou mais. Se identificarmos uma conta de alguém mais novo, tomaremos as medidas necessárias para encerrá-la e tratar os dados conforme a lei.

## 12. Encarregado e atualizações
12.1. Para falar com o encarregado pelo tratamento de dados pessoais, use a área de privacidade da sua conta. Se não conseguir entrar, use a Central de ajuda.

12.2. As versões desta Política ficam disponíveis para consulta. Quando houver uma nova versão em vigor, pediremos a sua ciência e o seu aceite no próximo acesso. Esse registro não substitui o consentimento específico, quando a lei o exigir.$doc$),

('TERMO_DE_CONFIDENCIALIDADE', 'Termo de Confidencialidade da Plataforma', $doc$> As informações do Nível 2 só podem ser usadas para avaliar a oportunidade. Não as divulgue sem autorização. O dever de sigilo continua mesmo depois do fim do acesso.

## 1. Partes e finalidade
1.1. Este Termo protege as informações que uma startup, chamada de Parte Reveladora, libera no Nível 2 a um investidor, chamado de Parte Receptora.

1.2. A Parte Receptora assume as obrigações deste Termo perante a Parte Reveladora. O Orbit Hub oferece os recursos de acesso e registro, mas não participa da negociação.

1.3. As informações só podem ser usadas para avaliar uma possível relação de investimento com a startup.

## 2. Aceite e autorização
2.1. O aceite é eletrônico e registra quem aceitou, a versão do documento, a data e a hora. Quem aceita por uma organização declara ter poderes para representá-la.

2.2. O aceite não garante o acesso. A startup decide individualmente se vai liberar o Nível 2 e por quanto tempo, dentro dos limites da plataforma.

2.3. Se a startup exigir um acordo de confidencialidade próprio (NDA), o acesso também dependerá da confirmação das duas partes. Quando esse acordo for aplicável, as condições dele prevalecem sobre este Termo no que for específico.

## 3. O que é confidencial
3.1. São confidenciais as informações não públicas disponibilizadas no Nível 2, em qualquer formato, incluindo:
- dados financeiros, projeções e condições de captação;
- estratégias, contratos, clientes e fornecedores;
- tecnologia, código, pesquisas e segredos de negócio;
- documentos do Data Room e análises que revelem o conteúdo deles.

## 4. O que não é confidencial
4.1. O dever de sigilo não se aplica à informação que, comprovadamente:
- já era pública ou se tornou pública sem violação deste Termo;
- já era conhecida pela Parte Receptora de forma legítima e sem dever de sigilo;
- foi recebida de um terceiro que podia divulgá-la;
- foi desenvolvida de forma independente, sem o uso das informações protegidas.

4.2. Dados pessoais continuam protegidos pela LGPD, mesmo nessas situações.

## 5. Obrigações da Parte Receptora
5.1. A Parte Receptora deve:
- usar as informações apenas para a finalidade deste Termo;
- protegê-las com cuidado compatível com o seu grau de sigilo;
- não copiar, publicar, vender ou compartilhar as informações sem autorização;
- não burlar os controles de acesso nem compartilhar links ou credenciais;
- avisar rapidamente a startup e o Orbit Hub se houver acesso ou divulgação indevida.

5.2. A autorização dada a uma organização não permite compartilhar contas. Só podem ter acesso os integrantes autorizados que precisem das informações para a avaliação. Eles devem cumprir as mesmas regras de sigilo.

5.3. Para compartilhar informações com consultores externos, é preciso ter autorização expressa da startup. Os consultores também devem assumir o dever de sigilo.

## 6. Divulgação exigida por lei
6.1. Se uma autoridade exigir a divulgação, a Parte Receptora deve revelar apenas o necessário. Quando a lei permitir, também deve avisar a startup antes, para que ela possa proteger os seus direitos.

## 7. Registros e fim do acesso
7.1. Os acessos ao Nível 2 são registrados e podem ser consultados pelos fundadores da startup. Os links dos documentos são temporários e pessoais.

7.2. O acesso termina no fim do prazo, quando é revogado, quando a conexão acaba ou quando há bloqueio. Também pode ser suspenso durante a apuração de uma possível violação.

7.3. Depois disso, a Parte Receptora deve parar de usar as informações e apagar ou devolver as cópias que tiver. A exceção são as cópias que a lei mandar guardar, que continuam sob sigilo.

## 8. Propriedade e dados pessoais
8.1. O acesso às informações não transfere propriedade, licença ou qualquer direito sobre elas.

8.2. A Parte Receptora que tratar dados pessoais contidos nos documentos deve cumprir a LGPD e limitar o uso ao necessário.

## 9. Duração do dever de sigilo
9.1. O dever de sigilo começa no primeiro acesso e continua por 5 anos após o fim dele. Segredos de negócio e informações protegidas por lei permanecem em sigilo enquanto tiverem essa condição.

9.2. O fim da conexão ou o encerramento da conta não elimina essas obrigações.

## 10. Descumprimento
10.1. A violação pode causar a suspensão do acesso, as medidas previstas na Política de Moderação e a responsabilização da Parte Receptora pelos danos comprovados, sem prejuízo de medidas judiciais.

10.2. Conforme o caso, a divulgação ou o uso indevido de segredo de negócio também pode configurar crime de concorrência desleal, previsto no art. 195 da Lei nº 9.279/1996.

## 11. Disposições finais
11.1. Este Termo não obriga as partes a investir, negociar ou liberar informações. Ele segue as leis do Brasil, e o foro será o definido em lei.

11.2. Quando houver uma nova versão, será preciso aceitá-la antes do próximo acesso ao Nível 2. As obrigações assumidas antes continuam valendo.$doc$),

('POLITICA_DE_MODERACAO', 'Política de Moderação', $doc$> Você pode denunciar condutas e conteúdos que violem as regras. A pessoa denunciada não vê quem denunciou. Quem recebe uma sanção pode recorrer, e o recurso é julgado por outra pessoa.

## 1. Objetivo e princípios
1.1. Esta Política busca manter o Orbit Hub seguro, confiável e respeitoso. A moderação segue critérios de necessidade, proporcionalidade, imparcialidade e proteção de dados.

1.2. Quem tem conflito de interesses declarado com a pessoa ou a startup denunciada não pode assumir nem decidir o caso.

## 2. O que pode ser denunciado
2.1. Você pode denunciar perfis, organizações, startups, conexões e reuniões por motivos como:
- fraude, golpe ou informação falsa;
- perfil falso ou uso da identidade de outra pessoa;
- assédio ou conduta abusiva;
- oferta pública irregular de valores mobiliários;
- vazamento de informações confidenciais ou dados pessoais;
- conteúdo ilegal ou impróprio;
- spam ou propaganda indevida.

## 3. Como denunciar
3.1. Use a opção Denunciar, escolha o motivo e descreva os fatos. Envie apenas as evidências necessárias, de forma legal.

3.2. A pessoa denunciada não vê quem fez a denúncia, salvo se houver obrigação legal ou ordem de autoridade competente. O denunciante é avisado quando a análise termina, mas não recebe detalhes sobre a outra pessoa.

3.3. Denúncias sabidamente falsas e tentativas de prejudicar alguém também violam esta Política.

## 4. Prioridade e prazo de análise
| Prioridade | Meta de análise |
| Crítica | 24 horas |
| Alta | 48 horas |
| Normal | 5 dias úteis |

4.1. A prioridade depende da categoria. Denúncias sobre o mesmo alvo podem ser reunidas em um caso. Uma denúncia mais grave pode aumentar a prioridade e reduzir o prazo. Os casos críticos são avisados imediatamente aos administradores.

4.2. Os prazos são metas de atendimento. Casos complexos ou que dependam de terceiros podem levar mais tempo.

## 5. Medidas preventivas
5.1. Para reduzir um risco durante a análise, a equipe pode suspender a conta, retirar a startup do catálogo ou suspender o acesso ao Nível 2.

5.2. As medidas preventivas são temporárias e não significam que houve culpa. Elas são desfeitas na decisão, exceto quando a sanção as mantém.

## 6. Sanções
6.1. A equipe considera a gravidade, os danos, as evidências e o histórico de sanções. As medidas possíveis são:
- advertência;
- remoção do conteúdo;
- suspensão por 7, 30 ou 90 dias;
- banimento, sempre com a aprovação de uma segunda pessoa.

6.2. As sanções podem ser progressivas. Violações graves podem justificar uma medida mais severa já na primeira ocorrência.

6.3. A pessoa afetada é avisada da decisão e do prazo para recorrer. Detalhes podem ser limitados para proteger terceiros, a investigação ou informações sigilosas.

## 7. Como recorrer
7.1. Você pode apresentar um recurso contra a sanção em até 15 dias. Explique o motivo e apresente as informações que devem ser reavaliadas. É possível recorrer uma vez de cada decisão.

7.2. O recurso é julgado por alguém que não tomou a decisão original. A meta de resposta é de 5 dias úteis. A sanção continua valendo durante essa análise.

7.3. Se o recurso for aceito, a sanção será revogada. A decisão encerra a análise na plataforma, mas não impede que a pessoa procure os órgãos competentes ou a Justiça.

## 8. Autoridades e preservação de provas
8.1. Podemos preservar registros, atender ordens válidas e comunicar fatos às autoridades quando a lei exigir ou permitir. Em uma situação de perigo imediato, procure primeiro os serviços de emergência.

## 9. Proteção de dados e atualizações
9.1. O acesso aos casos é restrito às pessoas autorizadas. Depois de 60 meses, os textos e as evidências das denúncias decididas são anonimizados, salvo se houver obrigação de guardá-los por mais tempo.

9.2. As mudanças desta Política e as versões anteriores ficam disponíveis para consulta. Para tirar dúvidas, use a Central de ajuda.$doc$),

('POLITICA_DE_PUBLICIDADE', 'Política de Publicidade', $doc$> Hoje, o Orbit Hub não vende anúncios nem cobra por posição no catálogo. Se isso mudar, todo conteúdo pago será identificado e seguirá estas regras.

## 1. Como funciona hoje
1.1. A seleção personalizada usa a tese e as preferências do investidor. As listas de novidades consideram a data de publicação. As edições temáticas são montadas pela curadoria.

1.2. Os destaques e os banners institucionais não são anúncios pagos. Eles não representam recomendação de investimento nem endosso a uma startup.

## 2. Se houver publicidade
2.1. Todo anúncio ou conteúdo patrocinado deverá:
- ser identificado de forma clara e visível;
- informar quem é o anunciante;
- ficar separado da seleção personalizada e da curadoria;
- cumprir a lei, incluindo o Código de Defesa do Consumidor, quando aplicável, e as normas do setor anunciado.

2.2. O pagamento não poderá comprar selo de verificação, aprovação da curadoria ou uma decisão de moderação mais favorável.

## 3. Conteúdo proibido
3.1. Não será permitida publicidade que:
- seja enganosa, abusiva, discriminatória ou ilegal;
- prometa retorno garantido ou esconda riscos;
- faça oferta irregular de valores mobiliários;
- use marcas, imagens ou depoimentos sem autorização;
- contenha golpe, programa malicioso ou coleta indevida de dados.

## 4. Responsabilidades do anunciante
4.1. O anunciante deverá garantir que as informações sejam verdadeiras e comprovar o que afirmar. Também deverá ter as autorizações e os registros exigidos para a atividade.

## 5. Privacidade
5.1. Não usamos cookies de publicidade nem vendemos dados pessoais a anunciantes. Se essa prática mudar, a Política de Privacidade será atualizada antes, e será adotada uma base legal adequada.

## 6. Análise e denúncias
6.1. A equipe poderá recusar ou remover uma publicidade que viole esta Política. Use a opção Denunciar ou a Central de ajuda para informar uma publicidade irregular ou um conteúdo pago sem identificação.

## 7. Atualizações
7.1. As mudanças desta Política e as versões anteriores ficam disponíveis para consulta.$doc$),

('AVISO_NAO_COMPROMISSO', 'Aviso: não representa compromisso de investimento', $doc$> Demonstrar interesse ou conversar pelo Orbit Hub não obriga ninguém a investir, captar recursos ou fechar negócio.

## 1. Interações na plataforma
1.1. Manifestar interesse, formar um Match, trocar mensagens, participar de reuniões, acessar o Nível 2 ou registrar uma intenção na rodada não é, por si só, uma proposta definitiva, uma promessa ou um contrato de investimento.

## 2. Como um investimento é formalizado
2.1. O investimento depende da análise e da decisão das partes, do cumprimento da lei e da assinatura dos documentos próprios. Ele acontece fora do Orbit Hub, que não recebe nem transfere os valores.

2.2. Este aviso não elimina os deveres de boa-fé e sigilo nem as obrigações de acordos assinados pelas partes.

## 3. Riscos
3.1. Investir em startups envolve risco alto, incluindo a perda total do valor investido e a dificuldade de vender a participação. Resultados passados e projeções não garantem resultados futuros.

3.2. O Orbit Hub não recomenda investimentos. Antes de decidir, analise os documentos e, se precisar, procure profissionais habilitados.$doc$),

('AVISO_DADOS_DECLARADOS', 'Aviso: dados declarados, não auditados', $doc$> As informações das startups são fornecidas pelos empreendedores. O Orbit Hub não audita esses dados. Confira tudo antes de tomar uma decisão.

## 1. Origem das informações
1.1. Textos, indicadores, resultados financeiros, dados de mercado, metas e projeções são declarados pelos empreendedores, que são responsáveis por mantê-los verdadeiros e atualizados.

## 2. O que a verificação e a curadoria significam
2.1. A verificação analisa os documentos exigidos para confirmar identidades e vínculos. A curadoria avalia se a apresentação segue as regras da plataforma.

2.2. Nenhuma delas é uma auditoria contábil, financeira, técnica ou jurídica. Elas também não garantem o resultado do negócio.

## 3. Projeções e indicadores
3.1. Projeções dependem de premissas e podem não se realizar. Confira a data de referência, a fonte e a forma de cálculo dos indicadores.

## 4. Antes de decidir
4.1. Para avaliar a oportunidade:
- peça documentos que comprovem as informações relevantes;
- confira a situação da empresa e dos responsáveis;
- avalie os riscos, a participação oferecida e as condições do negócio;
- procure profissionais habilitados, se precisar.

4.2. Se encontrar uma informação falsa ou enganosa, use a opção Denunciar.$doc$)
) AS novo (tipo, titulo, conteudo);
