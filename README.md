# ChatMix — Alerta de atendimento novo

Extensão do Google Chrome que **apita uma vez** (ding-ding) e mostra uma
notificação quando entra um atendimento novo no ChatMix. Não fica apitando
sem parar enquanto você conversa.

## Como baixar e instalar

1. Nesta página do GitHub, clique no botão verde **Code** e depois em
   **Download ZIP**.
2. Descompacte o ZIP numa pasta que você não vai apagar nem mover
   (ex.: Documentos). A pasta precisa continuar existindo, porque o Chrome
   lê a extensão direto dela.
3. No Chrome, abra `chrome://extensions`.
4. Ligue o **Modo do desenvolvedor** (canto superior direito).
5. Clique em **Carregar sem compactação** e selecione a pasta descompactada
   (a que contém o arquivo `manifest.json`).
6. Fixe o ícone azul de sininho na barra do Chrome.
7. Abra o ChatMix e atualize a aba uma vez (F5). Clique no sininho pra
   testar o apito e ajustar o volume.

## Como ela detecta

Ela vigia três sinais na tela do ChatMix e apita quando qualquer um aumenta:

- o número entre parênteses no título da aba — ex.: `(123) Chat de atendimento`;
- o contador junto das abas **Andamento** e **Espera**;
- a lista deixar de mostrar "Ainda não há atendimentos por aqui".

No ícone da extensão você vê a última leitura (título / Andamento / Espera),
liga/desliga o alerta, a notificação e o volume.

## Observações

- Funciona em qualquer servidor `*.chatmix.com.br`.
- A aba do ChatMix precisa estar aberta (pode estar em segundo plano).
- Se parar de apitar depois de uma atualização do ChatMix, abra uma issue aqui.
