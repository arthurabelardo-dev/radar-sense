# Radar Sense

Radar de mesa interativo para o Ideathon 2026.2 da UFPE. A proposta é que estudantes do ensino médio movimentem um objeto e acompanhem, no navegador, como o ângulo e a distância medidos mudam durante uma varredura ultrassônica.

## Estado do projeto

A primeira versão abre a página inicial em React com Vite. A próxima entrega é um simulador que envia ângulo em graus, distância em centímetros e indicação de detecção. Depois, um radar em SVG vai representar essas leituras.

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
