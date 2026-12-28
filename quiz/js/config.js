// Dados das contas. Enquanto um campo estiver vazio, a parte dele fica desligada.
// O passo a passo está em integracao/LEIA-ME.md
window.LP = {
  whatsapp: '556496762041',

  // Endereço do app da Web da planilha (termina em /exec)
  planilhaUrl: 'https://script.google.com/macros/s/AKfycbzH26oEIQBqUMx6B_a_49SVKEpE98a_O7-6877iRp7RK1hnMfKzlGtK0NEVIBI7K7ahIg/exec',

  // Google Tag Manager. As tags do Google Ads, da Meta e do Analytics são configuradas lá dentro.
  gtmId: 'GTM-NXNMCN6B',

  // Quem é o cliente ideal? Lista vazia quer dizer "qualquer um".
  // Com todas vazias, o evento "Cliente ideal" não é enviado.
  // Áreas: 'Saúde', 'Direito', 'Educação', 'Engenharia e tecnologia', 'Gestão', 'Humanas e sociais', 'Outra'
  // Etapas, travas (dificuldades) e prazos: use exatamente os textos dos botões do quiz.
  clienteIdeal: {
    areas: [],
    etapas: [],
    travas: [],
    prazos: []
  }
};
