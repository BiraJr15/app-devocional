# Meu Devocional v2 — Desenho das melhorias

**Data:** 27/12/2026 · **Status:** aprovado pelo Bira ("pode começar")
**Base:** app publicado (main @ 2f1cf69), 65 leituras de Mateus, 52 testes.

## Regras que não podem quebrar
- Progresso salvo intacto: `concluidas`, `revisoes`, `ultimaVisita`, `livroAtual` não mudam de forma nem de nome. Dados novos entram só como **campos novos** (`avulsas`, `desafios`). Um teste carrega um estado no formato atual e confere que tudo continua igual.
- Sem texto bíblico no app (só referências). Devocionais com texto original.
- Sem login, servidor ou serviço externo. Visual atual (chumbo, laranja, serifa, cartões).
- Os 5 passos continuam como estão (nomes e perguntas atuais). O botão Voltar já existe do passo 2 ao 5 e preserva o rascunho: só é conferido.

## Decisões
1. **Devocional do dia** (Início, acima de "Leitura de hoje"): ligado à leitura do dia. Se já leu hoje, é o da leitura feita hoje; senão, o da próxima leitura. Vem recolhido (título + "Ler devocional" + seta). Aberto: referência para guardar, reflexão (1–2 min), frase para guardar hoje, desafio com caixa de marcar, botão "Recolher devocional". Conteúdo em `conteudo/devocionais-mateus.js`, um por leitura (65). Leitura sem devocional: o cartão não aparece.
2. **Desafio cumprido** fica em `desafios[leituraId] = data` e aparece no diário, na entrada daquela leitura.
3. **Sequência**: dias com leitura do plano **ou** avulsa. Hoje sem leitura não quebra a de ontem. Destaque com 🔥 e o número abaixo das bolinhas.
4. **Semana clicável**: tocar num dia mostra, no lugar da mensagem da sequência, o que foi lido nele (plano e/ou avulsa) ou "Nada registrado neste dia".
5. **Tela Plano**: as 65 leituras com ✓ nas lidas, "Você está aqui" na próxima, frase acolhedora sobre dias pulados (o plano não acumula atraso).
6. **Li outra coisa**: formulário (o que li*, data*, motivo com atalho "Pregação do pastor", anotação, versículo para guardar). Salva em `avulsas`. Só fecha e limpa depois que salvar confirmar. Tela "Outras leituras" com busca sem acento, editar e apagar (com confirmação). Avulsa conta para semana e sequência, não avança Mateus (frase na tela). Também aparece no diário como "Leitura avulsa", e o diário busca as duas.
7. **Início sem rolagem** com o devocional recolhido: atalhos viram grade 2×2 (Meu diário, Revisão da semana, Plano, Li outra coisa). "Outras leituras" fica acessível pelo diário e depois de salvar uma avulsa.
8. **Publicação** como hoje: Pull Request para o Bira juntar.

## Tarefas
1. Dados: campos novos com padrão, migração testada, `setEstado` devolve se salvou.
2. Núcleo de avulsas (criar, editar, apagar, validar, buscar) com testes.
3. Semana, sequência e "o que li no dia" contando avulsas, com testes. Diário com as duas origens.
4. Devocional do dia e desafio (núcleo) + conteúdo dos 65, com testes de formato e de referência dentro do trecho.
5. Telas: Início, Plano, Li outra coisa / Outras leituras, Diário, Revisão.
6. Offline (lista de arquivos, cache), medições de tela, fluxos no navegador, revisão independente.
