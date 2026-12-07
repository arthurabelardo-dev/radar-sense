# Radar Sense

Radar de mesa interativo para o Ideathon 2026.2 da UFPE. A proposta é que estudantes do ensino médio movimentem um objeto e acompanhem, no navegador, como o ângulo e a distância medidos mudam durante uma varredura ultrassônica.

## Estado do projeto

A tela recebe leituras pela assinatura `subscribeToReadings` em `src/communication/radar.js`. O simulador percorre de 0° a 180° e volta em passos de 5°. Entre 45° e 65°, a leitura contém `distance: 60` (cm) e `detected: true`. Nos setores vazios, ela contém `distance: null` e `detected: false`. O campo `angle` indica o ângulo atual em graus. O radar em SVG exibe a leitura atual em um semicírculo de 100 cm. A escala começa em 0° à direita, passa por 90° no topo e chega a 180° à esquerda. O marcador âmbar acompanha a distância medida e desaparece quando o setor está vazio.

O painel abre no modo simulado e guarda as dez leituras com detecção mais recentes da sessão. Trocar a origem ou recarregar a página inicia uma nova sessão. Selecionar Hardware exibe o estado desconectado e interrompe a simulação.

Na etapa física, o ESP32 vai controlar um servo SG90 e ler o sensor HC-SR04. O plano é enviar as medições por WebSocket via Wi-Fi e usar a mesma interface nos modos simulado e real.

## Como executar

Use Node.js 24 e npm. Na raiz do repositório, execute:

```sh
npm ci
npm run dev
```

Abra o endereço local exibido pelo Vite. A página inicial deve mostrar **Radar Sense**. Para testar uma alteração, edite o título em `src/App.jsx` e salve. O navegador atualiza a página automaticamente.

Para gerar e conferir a versão de produção:

```sh
npm run build
npm run preview
```

O build gera a pasta `dist/`. O comando de pré-visualização informa o endereço para abrir essa versão no navegador.

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Página que carrega a aplicação |
| `src/main.jsx` | Inicializa o React |
| `src/App.jsx` | Define o conteúdo da tela inicial |
| `src/style.css` | Estilos da interface |
| `vite.config.js` | Configura a integração entre Vite e React |
