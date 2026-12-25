# Arka

Identidade arcano-tech: sigilos geométricos, circuitos rúnicos e brilho de energia em azul-profundo, violeta, dourado e ciano.

Aplicativo mobile pessoal em React Native com Expo, TypeScript e Expo Router. A interface de Arka usa superfícies translúcidas, marcas douradas e ciano funcional para destacar estados ativos.

## Navegação

- Deslize para os lados para alternar entre Início, Calendário, Pomodoro, Tarefas e Insights.
- Os pontos no topo mostram a tela atual e permitem ir direto a qualquer uma delas.
- No Android, o botão voltar retorna ao Início antes de sair do app.

## Interface

- Cada tela destaca um elemento visual: sigilo, calendário, anel do timer, anel de tarefas e anel de execução.
- Toque em um compromisso para focar ou apagar.
- As durações do Pomodoro, as rotinas diárias e os detalhes dos Insights ficam recolhidos até você tocar neles.

## Tela inicial e capacidade

- Ao abrir, a tela inicial apresenta o sigilo geométrico animado e o próximo compromisso do dia.
- A visão diária mostra a eficiência: minutos executados em relação ao tempo planejado, com o desvio e os compromissos que ainda aguardam fechamento.
- Ao fechar um compromisso, registre se foi concluído, parcial (com os minutos executados) ou desfeito.
- A média dos últimos dias considera apenas dias revisados; a tela também sinaliza quando a agenda passa de 90% da capacidade.
- Defina limites de horas e reuniões por dia. Os compromissos marcados como reunião entram no limite, e excessos geram uma recomendação do que reduzir.
- A capacidade acumulada da semana compara o tempo planejado com o limite diário configurado.

## Insights práticos

- A tela **Insights** interpreta os compromissos revisados nos últimos 30 dias, com uma recomendação prática, comparação entre tempo planejado e executado e ritmo de execução por dia da semana.
- O dashboard do To-do complementa os insights com taxa de conclusão, dias ativos e tarefas recorrentes no mesmo período.
- Dias e compromissos sem revisão não são tratados como decisões concluídas; o app pede mais histórico antes de sugerir tendências.
- O fundo compartilhado usa sigilos decorativos de baixa opacidade para reforçar a identidade arcano-tech sem competir com o conteúdo.

## Calendário

- Alterne entre as visualizações diária, semanal e mensal.
- Navegue pelos períodos com as setas ou volte à data atual com **Hoje**.
- Toque em um dia para selecioná-lo; a agenda abaixo acompanha a seleção.
- Cadastre compromissos com título, data, horário e observações opcionais.
- Informe o horário inicial e final; o intervalo aparece junto ao compromisso na agenda.
- Os compromissos ficam salvos localmente em SQLite e são indicados por pontos no calendário.
- Marque um compromisso como reunião ao cadastrá-lo para incluí-lo no limite diário.
- O Pomodoro começa com sessões de foco de 25 minutos e pausas de 5 minutos; personalize as durações na própria tela e elas ficam salvas localmente.
- O tempo de foco pode ser configurado entre 1 e 180 minutos, e a pausa entre 1 e 60 minutos. Alterações não interrompem um intervalo em andamento e passam a valer no próximo intervalo.
- Toque em um compromisso e escolha **Focar** para iniciar o foco vinculado a ele.
- Durante um intervalo de foco, **Ativar selo** abre o Modo Selo de Proteção: uma tela escurecida com o timer, o compromisso vinculado e o sigilo animado. Sair manualmente exige confirmação; o selo termina automaticamente com o intervalo.
- O Selo de Proteção não bloqueia notificações do sistema. Para silenciá-las, ative **Não Perturbe** nas configurações do aparelho.
- O efeito de vidro usa `expo-blur` e mantém os painéis em azul-noite, com acentos violeta, dourado e ciano em todas as telas principais.

## Tarefas diárias

- A tela inicial substitui a antiga visão geral por uma lista de tarefas do dia.
- Adicione tarefas, marque-as como concluídas ou exclua-as; o progresso é atualizado conforme você avança.
- Salve uma **rotina diária** para gerar uma tarefa automaticamente em cada dia atual ou futuro. Edite o modelo para mudar o idioma ou o texto; tarefas concluídas e registros anteriores permanecem intactos. Rotinas podem ser pausadas e retomadas.
- Use as setas para consultar tarefas de outros dias ou volte rapidamente para hoje.
- As tarefas ficam salvas localmente em SQLite e continuam disponíveis ao reabrir o aplicativo.

## Estrutura

- `src/app/` — rotas e telas.
- `src/components/` — componentes de interface.
- `src/styles/` — estilos isolados por tela.
- `src/theme/` — tokens visuais compartilhados.
- `src/providers/` e `src/lib/` — estado, acesso aos dados de compromissos e tarefas.
- `src/**/__tests__/` — testes unitários de componentes e regras de negócio.

## Testes

- `npm test` — executa os testes uma vez.
- `npm run test:watch` — reexecuta os testes durante o desenvolvimento.
- `npm run test:coverage` — gera o relatório de cobertura em `coverage/`.
- `npm run test:ci` — executa as suites em modo CI e aplica os limites de cobertura.
- `npm run typecheck` — verifica os tipos TypeScript.
- `npm run security:audit` — falha se a auditoria encontrar vulnerabilidades moderadas ou mais graves.

Os testes usam Jest com `jest-expo` e React Native Testing Library para verificar telas, componentes, calendário, formatadores e regras de produtividade. O workflow `.github/workflows/ci.yml` executa auditoria, lint, tipos, testes com cobertura e exportação Android em pushes e pull requests; o relatório de cobertura fica disponível como artefato da execução. Esses testes ajudam a detectar regressões, mas não substituem análise de vulnerabilidades, testes de segurança dedicados nem validação manual nos aparelhos.

Use `npm audit` para verificar todas as dependências e `npm audit --omit=dev` para verificar apenas as de produção. Os overrides em `package.json` mantêm `minimatch` e `glob` em versões corrigidas enquanto os pacotes Expo/Jest atualizam os intervalos declarados; reavalie-os após atualizações desses pacotes.

## Requisitos

- Node.js LTS
- Expo Go instalado no Android

## Executar no Android

1. Instale as dependências com `npm install`.
2. Inicie o servidor com `npx expo start`.
3. Conecte o celular e o computador à mesma rede Wi-Fi e leia o QR code exibido usando o Expo Go.

Se a rede local bloquear a conexão, inicie com `npx expo start --tunnel`.

## Gerar APK Android

O perfil `preview` do EAS gera um APK instalável diretamente no aparelho. Esta versão é a **1.1.2** (`versionCode` Android **4**). O projeto já está vinculado ao EAS e o identificador Android é `com.agendapessoal.personalizada`; mantenha ambos estáveis para que futuras atualizações sejam reconhecidas como o mesmo aplicativo.

1. Abra o PowerShell na pasta do projeto e confirme que está conectado à sua conta Expo:

   ```powershell
   npx eas-cli@latest whoami
   ```

   Se não estiver conectado, crie uma conta gratuita em [expo.dev](https://expo.dev/signup) e execute `npx eas-cli@latest login`.

2. Gere o APK:

   ```powershell
   npx eas-cli@latest build --platform android --profile preview --wait
   ```

3. Se solicitado, permita que o EAS gere e gerencie a chave de assinatura Android.
4. Ao concluir, abra o link do build exibido no terminal ou no painel EAS e baixe o APK.
5. Transfira o arquivo para o Android e abra-o para instalar. Se solicitado, permita a instalação de aplicativos dessa origem nas configurações do aparelho.

Esse APK é para instalação direta e testes pessoais; não é o pacote AAB destinado à Play Store. Não é necessária uma conta Google Play para gerar ou instalar o APK.

## Comandos

- `npm start` — inicia o servidor Expo.
- `npm run android` — inicia o Expo e tenta abrir no Android conectado.
- `npm run web` — inicia a versão web.
