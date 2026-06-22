# 🩸 ciclo.js — Controle de Ciclo Menstrual Otimizado

O **ciclo.js** é um ecossistema digital para monitoramento biológico menstrual e registro diário de sintomas. Desenvolvido com uma abordagem **Mobile-First** e arquitetura estritamente modular, o projeto entrega uma interface limpa, fluida em dispositivos touch e dotada de motores de cálculo autônomos que projetam janelas de fertilidade e fluxos futuros sem dependência de APIs externas.

---

## 🚀 Diferenciais Técnicos & Engenharia do Projeto

*   **Abordagem Mobile-First Real:** Interface nativamente projetada para interações por toque em smartphones (utilizando padrões visuais de *bottom-sheets* para modais) com evolução responsiva dinâmica para desktops através de Grid e Flexbox.
*   **Zero Poluição de Escopo (Clean JavaScript):** Código purificado, sem "gambiarras" ou variáveis flutuantes indesejadas. Organizado de forma lógica em motores de cálculo, gerenciamento de estado global e delegadores de eventos.
*   **Persistência Local Transparente:** Sincronização automática de estados e diários via `localStorage`, eliminando a necessidade de bancos de dados tradicionais para o funcionamento básico do app.
*   **Segurança de Dados e Blindagem Biológica:** Validador cronológico inteligente que impede o usuário de inserir datas futuras ou intervalos de ciclos que violem a plausibilidade biológica humana.

---

## 🎨 Identidade Visual (Paleta Conforto)

O design foi estruturado em tons pastel para garantir conforto de leitura durante o uso prolongado:
*   `#F9F7F7` (Fundo Geral) — Tom claro, limpo e confortável.
*   `#FFFFFF` (Cartões e Modais) — Contraste puro para destaque de informações.
*   `#B5EAD7` (Cor Primária) — Verde-pastel acolhedor para as principais ações e botões.
*   `#7A8B99` (Cor Secundária) — Cinza-azulado suave para leitura legível de textos e ícones.
*   `#FFDAC1` (Cor de Alerta) — Tom pêssego/laranja suave para fluxos anômalos fora de hora.

---

## 🎯 Regras de Negócio Implementadas

### 1. Calibração Inicial Inteligente
O sistema solicita a data de início das 3 últimas menstruações. Com base nelas:
*   Calcula a média real de dias entre os ciclos.
*   Projeta o início exato da próxima menstruação.
*   Calcula a janela de **Período Fértil** (14 dias antes do próximo ciclo estimado, aplicando margem de segurança de 3 dias antes e 1 dia depois).

### 2. Validador Cronológico de Entrada
O formulário de setup bloqueia tentativas de erro de digitação de forma rígida:
*   **Mínimo de 15 dias** entre fluxos, impedindo o registro de datas consecutivas errôneas no setup inicial.
*   **Máximo de 45 dias**, evitando que ciclos excessivamente longos quebrem a média matemática biológica.
*   **Trava de Futuro:** Bloqueio nativo em inputs de data usando a data atual como limitador `max`.

### 3. Diário de Sintomas e Mini-Modais Flutuantes (*Tooltips*)
*   **Indicador de Registro:** Os dias do calendário que possuem sintomas salvos ganham automaticamente uma borda cinza-azulada indicativa.
*   **Mini-Modal (Desktop):** Ao passar o mouse (*hover*) sobre um dia com registros, um balão flutuante estilizado exibe de forma super compacta o Humor (com emojis correspondentes), a presença de Cólica e as Observações adicionadas.

### 4. Controle de Fluxos Anômalos e Reset Seguro
*   **Lógica Condicional:** Exibição dinâmica de sub-opções caso haja sangramento ativo (Fluxo Regular, Ciclo Antecipado ou Fluxo Esporádico).
*   **Reset Customizado:** Substituição de alertas nativos do navegador (`confirm()`) por um modal de aviso de perigo personalizado e seguro para limpeza do `localStorage`.

---

## 📂 Organização de Arquivos

```text
├── index.html       # Marcação estrutural sem propriedades ou CSS inline.
├── style.css        # Centralização de estilos com regras estruturadas Mobile-First.
└── script.js        # Arquivo único fatiado logicamente em 4 partes sequenciais.
```

---

## 🛠️ Como Executar o Projeto

1. Faça o clone deste repositório para a sua máquina local:
   ```bash
   git clone https://github.com
   ```
2. Acesse a pasta do projeto:
   ```bash
   cd ciclo.js
   ```
3. Abra o arquivo `index.html` diretamente em qualquer navegador moderno ou execute com a extensão **Live Server** no VS Code.

---

## 📝 Licença

Este projeto está sob a licença MIT. Sinta-se livre para usar, modificar e distribuir.

Desenvolvido com 🩸 e JavaScript Puro.
