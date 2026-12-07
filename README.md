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

## Demonstração com o ESP32 virtual

1. Abra o [circuito Radar Sense no Wokwi](https://wokwi.com/projects/482712159127959553) e clique no botão verde ▶. Aguarde a compilação e a inicialização do ESP32.
2. Observe o braço do servo e o campo `angle` no monitor serial. O ângulo comandado percorre de 0° a 180° e volta, em passos de 5°. Cada linha JSON representa uma leitura.
3. Clique no sensor de dois círculos (HC-SR04) e ajuste a distância. A 60 cm, espere uma leitura próxima de 60 com detecção ativa. No teste, o monitor indicou `"distance":61,"detected":true`. A 150 cm, procure `"distance":null,"detected":false`. A distância configurada no Wokwi vale em todos os ângulos até que você a altere.
4. Para a exposição, deixe também o painel React aberto no modo **Simulador**. Ele demonstra o alvo angular do navegador, enquanto o monitor serial mostra as medições da placa virtual. A integração por WebSocket é uma etapa posterior.

Para recriar o circuito, abra um [projeto ESP32 em branco](https://wokwi.com/projects/new/esp32) e substitua o conteúdo das abas `sketch.ino` e `diagram.json` pelos arquivos de mesmo nome em [firmware/wokwi](firmware/wokwi). O firmware usa o PWM do próprio ESP32 para controlar o servo.

O diagrama representa a montagem virtual. Na bancada, adapte o sinal ECHO de 5 V do HC-SR04 para os 3,3 V da entrada do ESP32 antes de conectá-lo. O firmware usa GPIO 18 para TRIG, GPIO 19 para ECHO e GPIO 13 para o servo.

## Teste de bancada do ESP32

Separe um cabo USB de dados, ESP32 DevKit, HC-SR04, servo, protoboard, jumpers, resistores de 1 kΩ e 2 kΩ, uma fonte regulada de 5 V adequada ao servo e uma régua. Confira o modelo e a pinagem impressa na placa antes de montar. Os GPIOs abaixo correspondem ao sketch testado no ESP32 DevKitC V4 virtual.

Com tudo desligado, monte as ligações:

| Componente | Ligação |
| --- | --- |
| HC-SR04 TRIG | GPIO 18 |
| HC-SR04 ECHO | Resistor de 1 kΩ até o nó ligado ao GPIO 19. Ligue um resistor de 2 kΩ desse nó ao GND. |
| Servo, sinal | GPIO 13 |
| HC-SR04 VCC e servo V+ | 5 V da fonte externa |
| HC-SR04 GND, servo GND, ESP32 GND | Terra comum com o negativo da fonte externa |

Alimente o ESP32 pelo USB. Use os 5 V externos para os periféricos e compartilhe apenas o GND com a placa. O divisor reduz os 5 V do ECHO para aproximadamente 3,3 V no GPIO 19.

1. Na Arduino IDE, use o pacote de placas ESP32 da Espressif, selecione a placa correspondente e a porta COM que apareceu ao conectar o cabo. Crie um sketch e copie o conteúdo de [sketch.ino](firmware/wokwi/sketch.ino). Envie para a placa.
2. Com o braço do servo sem obstrução, veja se ele percorre o setor e inverte o sentido. Interrompa o teste se o braço bater no limite mecânico ou se o servo travar.
3. Abra o monitor serial a **115200 baud**. Com o sensor preso ao braço, coloque uma superfície plana diante dele a **60 cm**. Registre `angle`, `distance` e `detected` quando o sensor estiver voltado para o alvo.
4. Aproxime a superfície para **30 cm**, mantendo-a na mesma direção, e compare as leituras em ângulos semelhantes. Confirme que a distância lida caiu. No JSON, `angle` é o ângulo comandado ao servo e `distance` é calculada a partir do eco.

Referências: [Pinagem e alimentação do ESP32-DevKitC V4](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/hw-reference/esp32/get-started-devkitc.html) e [funcionamento do HC-SR04](https://docs.wokwi.com/parts/wokwi-hc-sr04).

## Demonstração ao vivo via MQTT

O ESP32 virtual publica medições em `test.mosquitto.org:1883`. O React assina o mesmo tópico, `radar-sense/demo-7a2cf9e1/reading`, via `wss://test.mosquitto.org:8081/mqtt`. Esta demonstração usa leituras simuladas e um broker público de testes.

1. Abra a [demonstração MQTT no Wokwi](https://wokwi.com/projects/482772259866162177) e inicie a simulação. Para recriá-la, carregue o sketch e o diagrama de [firmware/wokwi-mqtt](firmware/wokwi-mqtt) em um novo projeto ESP32 e adicione **PubSubClient** no **Library Manager** conforme `libraries.txt`.
2. No notebook, execute `npm ci` e `npm run dev`. Abra o painel e escolha **Wokwi · ESP32 virtual**. O indicador muda para **Wokwi conectado** ao receber a primeira leitura válida.
3. Ajuste o HC-SR04 virtual para **60 cm** e depois **150 cm**. Confira o marcador e o histórico no primeiro caso e **Setor vazio** no segundo.
4. Pare a simulação. Após cinco segundos sem leituras, o painel mostra **Wokwi desconectado** e limpa a leitura atual. Reinicie a simulação para testar a retomada.

Para trocar o broker ou separar duas demonstrações, ajuste `MQTT_HOST` e `MQTT_TOPIC` no sketch e configure `VITE_RADAR_MQTT_URL` e `VITE_RADAR_MQTT_TOPIC` no ambiente do Vite. Use o mesmo tópico nos dois lados e reinicie o servidor de desenvolvimento após alterar o ambiente. Caso a internet da exposição fique indisponível, selecione **Simulador** para rodar o radar localmente.

Referências: [gateway público do Wokwi](https://docs.wokwi.com/guides/esp32-wifi#the-public-gateway) e [portas do broker de testes Mosquitto](https://test.mosquitto.org/).

## Ensaio no notebook da exposição

Abra a versão de produção com `npm run preview` e deixe o circuito MQTT em outra janela. Entregue o controle do HC-SR04 ao participante e peça que vá de **60 a 30 cm** e volte a **60 cm**. Pergunte o que mudou no número e no marcador. Depois, ajuste para **150 cm** e peça que interprete o estado **Setor vazio**. Use o [material da estação em A4](docs/radar-sense-estacao.pdf) para explicar eco, distância e Wi-Fi.

A distância no painel é a estimativa em centímetros inteiros produzida pelo firmware. No teste do desktop, um ajuste de 49 cm no Wokwi apareceu como 50 cm no painel. Para investigar desvios, compare o valor configurado, a leitura do monitor serial e a leitura do painel.
