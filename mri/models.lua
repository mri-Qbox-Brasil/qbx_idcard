-- Card texts per model; a model only replaces what it names, the rest comes from configs/server.lua.
-- %s is the state chosen in the panel.
return {
    order = { 'original', 'brazil', 'portugal' },

    brazil = {
        country = 'Brasil',
        cards = {
            id_card = {
                title = 'CARTEIRA DE IDENTIDADE',
                subtitle = 'REGISTRO GERAL',
                agency = 'Secretaria de Segurança Pública',
                numberLabel = 'Registro geral',
                legal = 'Válida em todo o território de %s. Apresente este documento sempre que uma autoridade solicitar.',
            },
            driver_license = {
                title = 'CARTEIRA NACIONAL DE HABILITAÇÃO',
                subtitle = 'PERMISSÃO PARA DIRIGIR',
                agency = 'Departamento de Trânsito',
                numberLabel = 'Nº registro',
                legal = 'Porte obrigatório ao dirigir em %s. Adulterar este documento é crime.',
            },
            weaponlicense = {
                title = 'PORTE DE ARMA DE FOGO',
                subtitle = 'DEFESA PESSOAL',
                agency = 'Departamento de Polícia',
                numberLabel = 'Nº do porte',
                legal = 'Pessoal e intransferível. Leve este porte junto da arma registrada e apresente à polícia quando solicitado.',
            },
            lawyerpass = {
                title = 'IDENTIDADE DE ADVOGADO',
                subtitle = 'ADVOGADO(A)',
                agency = 'Ordem dos Advogados',
                numberLabel = 'Inscrição',
                legal = 'Identifica advogado(a) com inscrição regular na Ordem dos Advogados de %s.',
            },
        },
    },

    portugal = {
        country = 'Portugal',
        cards = {
            id_card = {
                title = 'CARTÃO DE CIDADÃO',
                subtitle = 'CITIZEN CARD',
                agency = 'Registos e Notariado',
                numberLabel = 'Nº documento',
                legal = 'Este cartão é pessoal e deve ser apresentado às autoridades sempre que solicitado. A sua falsificação é crime.',
            },
            driver_license = {
                title = 'CARTA DE CONDUÇÃO',
                subtitle = 'DRIVING LICENCE',
                agency = 'Mobilidade e Transportes',
                numberLabel = 'Nº da carta',
                legal = 'Obrigatória ao conduzir em %s. Deve ser apresentada às autoridades sempre que solicitada.',
            },
            weaponlicense = {
                title = 'LICENÇA DE USO E PORTE DE ARMA',
                subtitle = 'FIREARM LICENCE',
                agency = 'Polícia de Segurança',
                numberLabel = 'Nº da licença',
                legal = 'Pessoal e intransmissível. Deve acompanhar sempre a arma registada e ser apresentada à polícia quando solicitada.',
            },
            lawyerpass = {
                title = 'CÉDULA PROFISSIONAL',
                subtitle = 'ADVOGADO(A)',
                agency = 'Ordem dos Advogados',
                numberLabel = 'Nº da cédula',
                legal = 'Identifica advogado(a) com inscrição em vigor na Ordem dos Advogados de %s.',
            },
        },
    },
}
